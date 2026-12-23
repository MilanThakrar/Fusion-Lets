import { randomBytes, randomUUID, createHash } from "node:crypto";
import { mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import path from "node:path";
import { objectDirectory } from "./objects";
import type { Db, Sql } from "./sql";
import {
  canApproveFinance,
  canAssignRole,
  canReadDocument,
  canReadHouseholdNote,
  canReadOccupier,
  canReadProperty,
  canReadReport,
  homeFor,
  type Actor,
  type Role,
} from "./authz";
import { tokenHash } from "./billing-run";
import { exposureNights, londonToday } from "./dates";
import { parseEnquiry, type EnquiryInput } from "./enquiries";
import { inspectUpload } from "./files";
import { hashPassword, verifyPassword } from "./passwords";
import { totpMatches } from "./totp";
import { buildWorkQueue, queueCounts, type QueueSource } from "./work";

function objectDir(): string {
  return objectDirectory();
}

function pgCode(error: unknown): string {
  return error && typeof error === "object" && "code" in error ? String((error as { code: string }).code) : "";
}

export async function withAccount<T>(db: Db, accountId: string, fn: (tx: Sql) => Promise<T>): Promise<T> {
  if (!/^[0-9a-f-]{36}$/i.test(accountId)) throw new Error("Invalid account.");
  return db.transaction(async (tx) => {
    await tx.query(`SELECT set_config('app.account_id', $1, true)`, [accountId]);
    await tx.query(
      `SELECT set_config('app.role', COALESCE((
         SELECT role FROM role_grants
         WHERE account_id = $1::uuid AND revoked_at IS NULL
         ORDER BY CASE role
           WHEN 'administrator' THEN 1
           WHEN 'finance_approver' THEN 2
           WHEN 'billing' THEN 3
           WHEN 'management' THEN 4
           WHEN 'compliance' THEN 5
           WHEN 'property_manager' THEN 6
           WHEN 'landlord' THEN 7
           WHEN 'occupier' THEN 8
           ELSE 9 END
         LIMIT 1
       ), ''), true)`,
      [accountId],
    );
    await tx.exec(`SET LOCAL ROLE fusion_app`);
    return fn(tx);
  });
}

export async function saveEnquiry(db: Db, input: EnquiryInput) {
  const parsed = parseEnquiry(input);
  if (!parsed.ok) return parsed;
  try {
    return await db.transaction(async (tx) => {
      const found = await tx.query<{ id: string }>(`SELECT id FROM enquiries WHERE request_id = $1`, [
        parsed.value.requestId,
      ]);
      if (found.rows[0]) return { ok: true as const, id: found.rows[0].id, duplicate: true, status: "new" };
      const recent = await tx.query<{ count: string }>(
        `SELECT count(*)::text AS count FROM enquiries WHERE lower(email) = lower($1) AND created_at > now() - interval '1 hour'`,
        [parsed.value.email],
      );
      if (Number(recent.rows[0]?.count ?? 0) >= 8) {
        return { ok: false as const, error: "Too many enquiries from this email. Try again later." };
      }
      const enquiryId = randomUUID();
      await tx.query(
        `INSERT INTO enquiries (id, request_id, source, status, assigned_team, contact_name, email, phone, payload)
         VALUES ($1, $2, $3, 'new', $4, $5, $6, $7, $8::jsonb)`,
        [
          enquiryId,
          parsed.value.requestId,
          parsed.value.source,
          parsed.value.assignedTeam,
          parsed.value.contactName,
          parsed.value.email,
          parsed.value.phone,
          JSON.stringify(parsed.value.payload),
        ],
      );
      await tx.query(
        `INSERT INTO notification_outbox (trigger_key, channel, recipient, subject, body, state)
         VALUES ($1, 'staging', $2, $3, $4, 'pending')`,
        [
          `enquiry:${parsed.value.requestId}`,
          parsed.value.assignedTeam,
          `New ${parsed.value.source} enquiry`,
          `${parsed.value.contactName} submitted an enquiry for ${parsed.value.assignedTeam}.`,
        ],
      );
      await tx.query(
        `INSERT INTO audit_events (actor_id, action, object_type, object_id, summary, correlation_key)
         VALUES (NULL, 'enquiry.created', 'enquiry', $1, $2, $3)`,
        [enquiryId, `Saved ${parsed.value.source} enquiry.`, parsed.value.requestId],
      );
      return { ok: true as const, id: enquiryId, duplicate: false, status: "new" };
    });
  } catch {
    return { ok: false as const, error: "We could not save your enquiry. Nothing was stored." };
  }
}

const LOGIN_ATTEMPT_LIMIT = 8;
const MFA_ATTEMPT_LIMIT = 5;

function attemptKey(value: string): string {
  return createHash("sha256").update(value.trim().toLowerCase()).digest("hex");
}

async function attemptCount(db: Db, action: string, key: string): Promise<number> {
  const rows = await db.query<{ count: string }>(
    `SELECT count(*)::text AS count FROM audit_events
     WHERE action = $1 AND correlation_key = $2 AND at > now() - interval '15 minutes'`,
    [action, key],
  );
  return Number(rows.rows[0]?.count ?? 0);
}

async function recordAttempt(db: Db, action: string, key: string): Promise<void> {
  await db.query(
    `INSERT INTO audit_events (action, object_type, summary, correlation_key)
     VALUES ($1, 'session', 'Sign-in was not accepted.', $2)`,
    [action, key],
  );
}

export async function login(db: Db, email: string, password: string) {
  const key = attemptKey(email);
  if ((await attemptCount(db, "auth.login_failed", key)) >= LOGIN_ATTEMPT_LIMIT) {
    return { ok: false as const, error: "Those details were not recognised." };
  }
  const rows = await db.query<{
    id: string;
    password_hash: string;
    mfa_enabled: boolean;
    status: string;
    kind: string;
  }>(`SELECT id, password_hash, mfa_enabled, status, kind FROM accounts WHERE lower(email) = lower($1)`, [email]);
  const account = rows.rows[0];
  if (!account || account.status !== "active" || !(await verifyPassword(password, account.password_hash))) {
    await recordAttempt(db, "auth.login_failed", key);
    return { ok: false as const, error: "Those details were not recognised." };
  }
  if (account.mfa_enabled && account.kind !== "staff") {
    const challengeId = randomUUID();
    await db.query(
      `INSERT INTO mfa_challenges (id, account_id, expires_at) VALUES ($1, $2, now() + interval '5 minutes')`,
      [challengeId, account.id],
    );
    return { ok: true as const, mfaRequired: true, challengeId };
  }
  const token = await openSession(db, account.id);
  return { ok: true as const, mfaRequired: false, token, accountId: account.id };
}

export async function verifyMfa(db: Db, challengeId: string, code: string) {
  const key = attemptKey(challengeId);
  if ((await attemptCount(db, "auth.mfa_failed", key)) >= MFA_ATTEMPT_LIMIT) {
    if (/^[0-9a-f-]{36}$/i.test(challengeId)) {
      await db.query(`UPDATE mfa_challenges SET used_at = now() WHERE id = $1 AND used_at IS NULL`, [challengeId]);
    }
    return { ok: false as const, error: "That verification has expired. Sign in again." };
  }
  const rows = await db.query<{ account_id: string; mfa_secret: string; expires_at: string; used_at: string | null }>(
    `SELECT c.account_id, a.mfa_secret, c.expires_at::text, c.used_at::text
     FROM mfa_challenges c JOIN accounts a ON a.id = c.account_id
     WHERE c.id = $1`,
    [challengeId],
  );
  const challenge = rows.rows[0];
  if (!challenge || challenge.used_at || new Date(challenge.expires_at).getTime() < Date.now()) {
    return { ok: false as const, error: "That verification has expired. Sign in again." };
  }
  if (!challenge.mfa_secret || !totpMatches(challenge.mfa_secret, code)) {
    await recordAttempt(db, "auth.mfa_failed", key);
    return { ok: false as const, error: "That verification code was not accepted." };
  }
  await db.query(`UPDATE mfa_challenges SET used_at = now() WHERE id = $1 AND used_at IS NULL`, [challengeId]);
  const token = await openSession(db, challenge.account_id);
  return { ok: true as const, token, accountId: challenge.account_id };
}

async function openSession(db: Db, accountId: string): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await db.query(
    `INSERT INTO sessions (id, account_id, token_hash, expires_at) VALUES ($1, $2, $3, now() + interval '12 hours')`,
    [randomUUID(), accountId, tokenHash(token)],
  );
  return token;
}

export async function readSession(db: Db, token: string | undefined) {
  if (!token) return null;
  const rows = await db.query<{ account_id: string }>(
    `SELECT account_id FROM sessions WHERE token_hash = $1 AND revoked_at IS NULL AND expires_at > now()`,
    [tokenHash(token)],
  );
  return rows.rows[0]?.account_id ?? null;
}

export async function logout(db: Db, token: string | undefined) {
  if (!token) return;
  await db.query(`UPDATE sessions SET revoked_at = now() WHERE token_hash = $1 AND revoked_at IS NULL`, [tokenHash(token)]);
}

export async function loadActor(db: Db, accountId: string): Promise<Actor | null> {
  const accounts = await db.query<{ id: string; party_id: string | null; status: Actor["status"] }>(
    `SELECT id, party_id, status FROM accounts WHERE id = $1`,
    [accountId],
  );
  const account = accounts.rows[0];
  if (!account) return null;
  const grants = await db.query<{ role: Role; scope_type: string; scope_id: string | null; team: string | null; revoked: boolean }>(
    `SELECT role, scope_type, scope_id::text, team, revoked_at IS NOT NULL AS revoked
     FROM role_grants WHERE account_id = $1`,
    [accountId],
  );
  return {
    accountId: account.id,
    partyId: account.party_id,
    status: account.status,
    grants: grants.rows.map((grant) => ({
      role: grant.role,
      scopeType: grant.scope_type,
      scopeId: grant.scope_id,
      team: grant.team,
      revoked: grant.revoked,
    })),
  };
}

export async function destinationFor(db: Db, accountId: string): Promise<string> {
  const actor = await loadActor(db, accountId);
  return actor ? homeFor(actor) : "/";
}

export async function accessRecord(db: Db, accountId: string | null, type: string, recordId: string) {
  if (!accountId) return { ok: false as const, status: 401 as const, error: "Sign in required." };
  const actor = await loadActor(db, accountId);
  if (!actor || actor.status !== "active") return { ok: false as const, status: 403 as const, error: "This account cannot be used." };

  if (type === "property") {
    const owners = await db.query<{ party_id: string }>(
      `SELECT party_id FROM property_parties WHERE property_id = $1 AND ended_on IS NULL AND role = 'primary_landlord'`,
      [recordId],
    );
    if (!owners.rows.length) return { ok: false as const, status: 404 as const, error: "That record was not found." };
    const decision = canReadProperty(actor, { id: recordId, ownerPartyIds: owners.rows.map((row) => row.party_id) });
    if (!decision.ok) return decision;
    const visible = await withAccount(db, accountId, (tx) =>
      tx.query(`SELECT id, reference, address_line FROM properties WHERE id = $1`, [recordId]),
    );
    if (!visible.rows.length) return { ok: false as const, status: 403 as const, error: "You do not have access to that record." };
    return { ok: true as const, data: visible.rows[0] };
  }

  if (type === "occupier") {
    const people = await db.query<{ party_id: string; property_id: string; current: boolean }>(
      `SELECT m.party_id, pl.property_id, (pl.departed_on IS NULL) AS current
       FROM placement_members m JOIN placements pl ON pl.id = m.placement_id
       WHERE m.party_id = $1
       ORDER BY pl.departed_on NULLS FIRST
       LIMIT 1`,
      [recordId],
    );
    const person = people.rows[0];
    if (!person) return { ok: false as const, status: 404 as const, error: "That record was not found." };
    const decision = canReadOccupier(actor, {
      partyId: person.party_id,
      propertyId: person.property_id,
      current: person.current,
    });
    if (!decision.ok) return decision;
    return { ok: true as const, data: { partyId: person.party_id, propertyId: person.property_id } };
  }

  if (type === "document") {
    const docs = await db.query<{
      audience: "owner" | "resident" | "staff" | "council";
      property_id: string | null;
    }>(`SELECT audience, property_id FROM documents WHERE id = $1`, [recordId]);
    const document = docs.rows[0];
    if (!document) return { ok: false as const, status: 404 as const, error: "That record was not found." };
    const grants = await db.query<{ party_id: string; open: boolean }>(
      `SELECT party_id, (ends_on IS NULL OR ends_on >= CURRENT_DATE) AS open FROM document_grants WHERE document_id = $1`,
      [recordId],
    );
    const decision = canReadDocument(actor, {
      audience: document.audience,
      propertyId: document.property_id,
      grantedPartyIds: grants.rows.filter((grant) => grant.open).map((grant) => grant.party_id),
      grantOpen: grants.rows.some((grant) => grant.open && grant.party_id === actor.partyId),
    });
    if (!decision.ok) return decision;
    const visible = await withAccount(db, accountId, (tx) =>
      tx.query(`SELECT id, title, audience FROM documents WHERE id = $1`, [recordId]),
    );
    if (!visible.rows.length) return { ok: false as const, status: 403 as const, error: "You do not have access to that record." };
    return { ok: true as const, data: visible.rows[0] };
  }

  if (type === "household-note") {
    const notes = await db.query<{ property_id: string }>(
      `SELECT pl.property_id FROM household_notes n JOIN placements pl ON pl.id = n.placement_id WHERE n.id = $1`,
      [recordId],
    );
    if (!notes.rows[0]) return { ok: false as const, status: 404 as const, error: "That record was not found." };
    const decision = canReadHouseholdNote(actor, notes.rows[0].property_id);
    if (!decision.ok) return decision;
    const visible = await withAccount(db, accountId, (tx) =>
      tx.query(`SELECT id FROM household_notes WHERE id = $1`, [recordId]),
    );
    if (!visible.rows.length) return { ok: false as const, status: 403 as const, error: "You do not have access to that record." };
    return { ok: true as const, data: visible.rows[0] };
  }

  return { ok: false as const, status: 404 as const, error: "That record was not found." };
}

export async function listOccupiers(db: Db, accountId: string) {
  const actor = await loadActor(db, accountId);
  if (!actor || actor.status !== "active") return [];
  const live = actor.grants.filter((grant) => !grant.revoked);
  const admin = live.some((grant) => grant.role === "administrator");
  const propertyIds = [
    ...new Set(
      live.filter((grant) => grant.role === "property_manager" && grant.scopeId).map((grant) => grant.scopeId as string),
    ),
  ];
  if (!admin && propertyIds.length === 0) return [];
  const rows = await withAccount(db, accountId, (tx) =>
    tx.query<{ id: string; display_name: string; address_line: string | null; current: boolean }>(
      `SELECT DISTINCT ON (p.id)
              p.id, p.display_name, pr.address_line,
              (pl.departed_on IS NULL AND m.ended_on IS NULL) AS current
       FROM parties p
       JOIN placement_members m ON m.party_id = p.id
       JOIN placements pl ON pl.id = m.placement_id
       JOIN properties pr ON pr.id = pl.property_id
       WHERE p.organisation_role = 'occupier'
         AND ($1::boolean OR pr.id = ANY($2::uuid[]))
       ORDER BY p.id, (m.ended_on IS NULL) DESC, pl.departed_on DESC NULLS LAST`,
      [admin, propertyIds],
    ),
  );
  return rows.rows.sort((a, b) => a.display_name.localeCompare(b.display_name));
}

export async function propertiesFor(db: Db, accountId: string) {
  return withAccount(db, accountId, (tx) =>
    tx.query<{ id: string; reference: string; address_line: string; postcode: string; borough: string }>(
      `SELECT id, reference, address_line, postcode, borough FROM properties ORDER BY address_line`,
    ),
  );
}

export async function createBooking(
  db: Db,
  input: { propertyId: string; reference: string; council: string; start: string; depart: string; nightly: number },
) {
  const bookingId = randomUUID();
  try {
    await db.transaction(async (tx) => {
      await tx.query(`SELECT id FROM properties WHERE id = $1 FOR UPDATE`, [input.propertyId]);
      await tx.query(
        `INSERT INTO bookings (id, property_id, reference, council_name, starts_on, departs_on, nightly_rate_pence, confirmed_on, source_reference)
         VALUES ($1, $2, $3, $4, $5::date, $6::date, $7, CURRENT_DATE, 'desk')`,
        [bookingId, input.propertyId, input.reference, input.council, input.start, input.depart, input.nightly],
      );
    });
    return { ok: true as const, id: bookingId };
  } catch (error) {
    const message = error instanceof Error ? error.message : "The booking was not saved.";
    if (message.includes("overlap")) return { ok: false as const, error: "Those dates overlap an existing stay." };
    if (message.includes("lease")) return { ok: false as const, error: "That booking sits outside the lease." };
    return { ok: false as const, error: "The booking was not saved." };
  }
}

export async function saveUpload(
  db: Db,
  accountId: string,
  input: { propertyId: string; bookingId?: string; title: string; bytes: Uint8Array },
) {
  const actor = await loadActor(db, accountId);
  if (!actor) return { ok: false as const, error: "Sign in required." };
  const allowed =
    actor.grants.some((grant) => !grant.revoked && grant.role === "administrator") ||
    actor.grants.some((grant) => !grant.revoked && grant.role === "property_manager" && grant.scopeId === input.propertyId) ||
    actor.grants.some((grant) => !grant.revoked && grant.role === "compliance" && grant.scopeId === input.propertyId);
  if (!allowed) return { ok: false as const, status: 403 as const, error: "You do not have access to that record." };
  const inspected = inspectUpload(input.bytes);
  if (!inspected.ok) return { ok: false as const, error: inspected.error };
  if (input.bookingId) {
    const booking = await db.query<{ property_id: string }>(`SELECT property_id FROM bookings WHERE id = $1`, [
      input.bookingId,
    ]);
    if (booking.rows[0]?.property_id !== input.propertyId) {
      return { ok: false as const, error: "The booking does not belong to that property." };
    }
  }
  const documentId = randomUUID();
  const key = `${documentId}-v1`;
  mkdirSync(objectDir(), { recursive: true });
  const full = path.join(/* turbopackIgnore: true */ objectDir(), key);
  try {
    await db.transaction(async (tx) => {
      await tx.query(
        `INSERT INTO documents (id, property_id, title, audience, source_reference) VALUES ($1, $2, $3, 'staff', 'upload')`,
        [documentId, input.propertyId, input.title],
      );
      await tx.query(
        `INSERT INTO document_versions (id, document_id, version_no, storage_key, checksum, content_type, byte_size, scan_state)
         VALUES ($1, $2, 1, $3, $4, $5, $6, 'clean')`,
        [
          randomUUID(),
          documentId,
          key,
          createHash("sha256").update(input.bytes).digest("hex"),
          inspected.contentType,
          input.bytes.byteLength,
        ],
      );
      if (input.bookingId) {
        await tx.query(
          `INSERT INTO document_links (id, document_id, parent_type, parent_id) VALUES (gen_random_uuid(), $1, 'booking', $2)`,
          [documentId, input.bookingId],
        );
      }
    });
    writeFileSync(full, input.bytes);
    return { ok: true as const, id: documentId };
  } catch {
    if (exists(full)) unlinkSync(full);
    return { ok: false as const, error: "The upload did not complete. No version was kept." };
  }
}

function exists(file: string): boolean {
  try {
    readFileSync(file);
    return true;
  } catch {
    return false;
  }
}

export async function addCertificateVersion(db: Db, accountId: string, requirementId: string, bytes: Uint8Array) {
  const actor = await loadActor(db, accountId);
  if (!actor?.grants.some((grant) => !grant.revoked && (grant.role === "compliance" || grant.role === "administrator"))) {
    return { ok: false as const, error: "You do not have access to that record." };
  }
  const inspected = inspectUpload(bytes);
  if (!inspected.ok) {
    const count = await db.query<{ count: string }>(`SELECT count(*)::text AS count FROM document_versions`);
    return { ok: false as const, error: inspected.error, versions: Number(count.rows[0].count) };
  }
  const requirement = await db.query<{ property_id: string; kind: string }>(
    `SELECT property_id, kind FROM requirements WHERE id = $1`,
    [requirementId],
  );
  if (!requirement.rows[0]) return { ok: false as const, error: "That requirement was not found." };
  const certificateId = randomUUID();
  await db.query(
    `INSERT INTO certificates (id, requirement_id, property_id, kind, status, review_status, version_no)
     VALUES ($1, $2, $3, $4, 'pending_review', 'pending',
       (SELECT COALESCE(MAX(version_no), 0) + 1 FROM certificates WHERE requirement_id = $2))`,
    [certificateId, requirementId, requirement.rows[0].property_id, requirement.rows[0].kind],
  );
  return { ok: true as const, id: certificateId, status: "pending_review" as const };
}

export async function acceptCertificate(db: Db, accountId: string, certificateId: string) {
  const actor = await loadActor(db, accountId);
  if (!actor?.grants.some((grant) => !grant.revoked && (grant.role === "compliance" || grant.role === "administrator"))) {
    return { ok: false as const, error: "You do not have access to that record." };
  }
  try {
    return await db.transaction(async (tx) => {
      const incoming = await tx.query<{ requirement_id: string; property_id: string; review_status: string }>(
        `SELECT requirement_id, property_id, review_status FROM certificates WHERE id = $1 FOR UPDATE`,
        [certificateId],
      );
      const next = incoming.rows[0];
      if (!next || next.review_status !== "pending") return { ok: false as const, error: "That version is not waiting for review." };
      const previous = await tx.query<{ id: string }>(
        `SELECT id FROM certificates
         WHERE requirement_id = $1 AND id <> $2 AND status IN ('current', 'expired')
         ORDER BY version_no DESC LIMIT 1 FOR UPDATE`,
        [next.requirement_id, certificateId],
      );
      await tx.query(
        `UPDATE certificates SET status = 'current', review_status = 'accepted', updated_at = now() WHERE id = $1`,
        [certificateId],
      );
      if (previous.rows[0]) {
        await tx.query(
          `UPDATE certificates SET status = 'superseded', superseded_by = $2, updated_at = now() WHERE id = $1`,
          [previous.rows[0].id, certificateId],
        );
        await tx.query(
          `UPDATE tasks SET status = 'done', completed_at = now(), updated_at = now()
           WHERE property_id = $1 AND kind = 'compliance' AND status = 'open'`,
          [next.property_id],
        );
      }
      return { ok: true as const, superseded: previous.rows[0]?.id ?? null };
    });
  } catch {
    return { ok: false as const, error: "The review was not saved." };
  }
}

export async function reportRepair(
  db: Db,
  accountId: string,
  input: { room: string; issue: string; details: string; access: string; bytes?: Uint8Array },
) {
  const actor = await loadActor(db, accountId);
  if (!actor?.partyId || !actor.grants.some((grant) => !grant.revoked && grant.role === "occupier")) {
    return { ok: false as const, error: "You do not have access to that record." };
  }
  let inspected: ReturnType<typeof inspectUpload> | null = null;
  if (input.bytes && input.bytes.byteLength) {
    inspected = inspectUpload(input.bytes);
    if (!inspected.ok) return { ok: false as const, error: inspected.error };
  }
  const placement = await db.query<{ id: string; property_id: string }>(
    `SELECT pl.id, pl.property_id
     FROM placements pl
     JOIN placement_members m ON m.placement_id = pl.id
     WHERE m.party_id = $1 AND pl.departed_on IS NULL AND m.ended_on IS NULL
     LIMIT 1`,
    [actor.partyId],
  );
  if (!placement.rows[0]) return { ok: false as const, error: "No current home was found." };
  const repairId = randomUUID();
  const reference = `REP-${repairId.slice(0, 4).toUpperCase()}`;
  const documentId = inspected?.ok ? randomUUID() : null;
  const storageKey = documentId ? `${documentId}-v1` : null;
  await db.transaction(async (tx) => {
    await tx.query(
      `INSERT INTO repairs (id, reference, property_id, placement_id, reporter_party_id, title, room, priority, due_on, access_notes, status, responsibility)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'routine', CURRENT_DATE + 7, $8, 'open', 'Fusion Lets')`,
      [
        repairId,
        reference,
        placement.rows[0].property_id,
        placement.rows[0].id,
        actor.partyId,
        input.issue,
        input.room,
        input.access,
      ],
    );
    await tx.query(
      `INSERT INTO repair_events (id, repair_id, body, visibility) VALUES ($1, $2, $3, 'resident')`,
      [randomUUID(), repairId, input.details || "Repair reported."],
    );
    if (documentId && storageKey && inspected?.ok && input.bytes) {
      await tx.query(
        `INSERT INTO documents (id, property_id, title, audience, source_reference) VALUES ($1, $2, $3, 'resident', 'repair')`,
        [documentId, placement.rows[0].property_id, `${reference} photo`],
      );
      await tx.query(
        `INSERT INTO document_versions (id, document_id, version_no, storage_key, checksum, content_type, byte_size, scan_state)
         VALUES ($1, $2, 1, $3, $4, $5, $6, 'clean')`,
        [
          randomUUID(),
          documentId,
          storageKey,
          createHash("sha256").update(input.bytes).digest("hex"),
          inspected.contentType,
          input.bytes.byteLength,
        ],
      );
      await tx.query(
        `INSERT INTO document_grants (id, document_id, party_id, starts_on) VALUES ($1, $2, $3, CURRENT_DATE)`,
        [randomUUID(), documentId, actor.partyId],
      );
    }
  });
  if (storageKey && input.bytes) {
    try {
      mkdirSync(objectDir(), { recursive: true });
      writeFileSync(path.join(/* turbopackIgnore: true */ objectDir(), storageKey), input.bytes);
    } catch {
      await db.query(`DELETE FROM document_grants WHERE document_id = $1`, [documentId]);
      await db.query(`DELETE FROM document_versions WHERE document_id = $1`, [documentId]);
      await db.query(`DELETE FROM documents WHERE id = $1`, [documentId]);
      await db.query(`DELETE FROM repair_events WHERE repair_id = $1`, [repairId]);
      await db.query(`DELETE FROM repairs WHERE id = $1`, [repairId]);
      return { ok: false as const, error: "The photo could not be stored. Nothing was saved." };
    }
  }
  return { ok: true as const, reference };
}

export async function closeRepair(db: Db, accountId: string, repairId: string, note: string) {
  const actor = await loadActor(db, accountId);
  const repair = await db.query<{ property_id: string; status: string }>(
    `SELECT property_id, status FROM repairs WHERE id = $1`,
    [repairId],
  );
  if (!repair.rows[0] || !actor) return { ok: false as const, error: "That repair was not found." };
  const allowed = actor.grants.some(
    (grant) =>
      !grant.revoked &&
      (grant.role === "administrator" || (grant.role === "property_manager" && grant.scopeId === repair.rows[0].property_id)),
  );
  if (!allowed) return { ok: false as const, error: "You do not have access to that record." };
  await db.transaction(async (tx) => {
    await tx.query(`UPDATE repairs SET status = 'closed', updated_at = now() WHERE id = $1`, [repairId]);
    await tx.query(
      `INSERT INTO repair_events (id, repair_id, body, visibility) VALUES ($1, $2, $3, 'resident')`,
      [randomUUID(), repairId, note],
    );
  });
  return { ok: true as const };
}

export async function visibleRepairEvents(db: Db, accountId: string, repairId: string) {
  return withAccount(db, accountId, (tx) =>
    tx.query<{ body: string; visibility: string }>(
      `SELECT body, visibility FROM repair_events WHERE repair_id = $1 ORDER BY created_at`,
      [repairId],
    ),
  );
}

export async function workQueue(db: Db, today = londonToday()) {
  const properties = await db.query<{
    id: string;
    address_line: string;
    manager: string;
    manager_account_id: string;
    finish_on: string;
    departs_on: string | null;
    reference: string | null;
  }>(
    `SELECT p.id, p.address_line, a.display_name AS manager, p.manager_account_id, g.finish_on::text,
            b.departs_on::text, b.reference
     FROM properties p
     JOIN accounts a ON a.id = p.manager_account_id
     JOIN landlord_agreements g ON g.property_id = p.id AND g.archived_at IS NULL
     LEFT JOIN bookings b ON b.property_id = p.id AND b.archived_at IS NULL
       AND b.departs_on = (
         SELECT max(departs_on) FROM bookings WHERE property_id = p.id AND archived_at IS NULL
       )`,
  );
  const certificates = await db.query<{ id: string; property_id: string; kind: string; expires_on: string; status: string }>(
    `SELECT id, property_id, kind, expires_on::text, status FROM certificates WHERE status IN ('expired', 'current')`,
  );
  const repairs = await db.query<{ id: string; property_id: string; title: string; due_on: string; status: string }>(
    `SELECT id, property_id, title, due_on::text, status FROM repairs WHERE status <> 'closed'`,
  );
  const source: QueueSource = {
    today,
    properties: properties.rows.map((row) => ({
      id: row.id,
      address: row.address_line,
      manager: row.manager,
      managerAccountId: row.manager_account_id,
      leaseFinish: String(row.finish_on).slice(0, 10),
      bookingDeparture: row.departs_on ? String(row.departs_on).slice(0, 10) : null,
      bookingReference: row.reference,
    })),
    certificates: certificates.rows.map((row) => ({
      id: row.id,
      propertyId: row.property_id,
      title: row.kind === "gas" ? "Gas safety overdue" : "Electrical report",
      expiresOn: String(row.expires_on).slice(0, 10),
      status: row.status === "expired" ? "expired" : "current",
    })),
    repairs: repairs.rows.map((row) => ({
      id: row.id,
      propertyId: row.property_id,
      title: row.title,
      dueOn: String(row.due_on).slice(0, 10),
      status: row.status,
    })),
  };
  const items = buildWorkQueue(source);
  const willow = source.properties.find((row) => row.address.includes("Willow"));
  const nights =
    willow?.bookingDeparture && willow.leaseFinish
      ? exposureNights(willow.bookingDeparture, willow.leaseFinish)
      : 0;
  return { items, counts: queueCounts(items, today), exposureNights: nights, exposureProperty: willow?.address ?? "" };
}

export async function runReminders(db: Db) {
  const inserted = await db.query(
    `INSERT INTO notification_outbox (trigger_key, channel, recipient, subject, body, state)
     SELECT 'task:' || id::text || ':due:' || due_on::text, 'staging', 'repairs@fusionlets.example', title, reason, 'pending'
     FROM tasks WHERE status = 'open' AND due_on IS NOT NULL
     ON CONFLICT (trigger_key) DO NOTHING
     RETURNING id`,
  );
  return { created: inserted.rows.length };
}

export async function decemberSnapshot(db: Db) {
  const leased = await db.query<{ count: string }>(
    `SELECT count(*)::text AS count FROM landlord_agreements
     WHERE archived_at IS NULL AND starts_on <= '2026-12-31' AND finish_on >= '2026-12-01'`,
  );
  const occupied = await db.query<{ count: string }>(
    `SELECT count(DISTINCT property_id)::text AS count FROM bookings
     WHERE archived_at IS NULL AND starts_on <= '2026-12-31' AND departs_on > '2026-12-01'`,
  );
  const payables = await db.query<{ property_id: string; amount_pence: number; status: string }>(
    `SELECT property_id, amount_pence, status FROM payables WHERE period_start = '2026-12-01'`,
  );
  const invoices = await db.query<{ property_id: string; amount_pence: number; status: string }>(
    `SELECT property_id, amount_pence, status FROM invoices WHERE period_start = '2026-12-01'`,
  );
  const amira = await db.query<{ sum: string }>(
    `SELECT COALESCE(SUM(p.amount_pence), 0)::text AS sum
     FROM payables p
     JOIN property_parties pp ON pp.property_id = p.property_id AND pp.ended_on IS NULL AND pp.role = 'primary_landlord'
     WHERE p.period_start = '2026-12-01' AND pp.party_id = $1`,
    ["11111111-1111-4111-8111-111111111101"],
  );
  const payableTotal = payables.rows.reduce((sum, row) => sum + Number(row.amount_pence), 0);
  const forecast = invoices.rows.reduce((sum, row) => sum + Number(row.amount_pence), 0);
  const issued = invoices.rows
    .filter((row) => row.status === "issued")
    .reduce((sum, row) => sum + Number(row.amount_pence), 0);
  const leasedCount = Number(leased.rows[0].count);
  const occupiedCount = Number(occupied.rows[0].count);
  return {
    occupancyPercent: leasedCount === 0 ? 0 : Math.round((occupiedCount / leasedCount) * 1000) / 10,
    occupied: occupiedCount,
    leased: leasedCount,
    amiraPence: Number(amira.rows[0].sum),
    payablePence: payableTotal,
    forecastPence: forecast,
    spreadPence: forecast - payableTotal,
    spreadPercent: forecast === 0 ? 0 : Math.round(((forecast - payableTotal) / forecast) * 1000) / 10,
    issuedDebtPence: issued,
  };
}

export async function issueInvoice(db: Db, accountId: string, invoiceId: string) {
  const actor = await loadActor(db, accountId);
  if (!actor || !canReadReport(actor).ok) return { ok: false as const, error: "You do not have access to that record." };
  await db.query(
    `UPDATE invoices SET status = 'issued', issued_at = now(), locked_at = now() WHERE id = $1 AND status = 'draft'`,
    [invoiceId],
  );
  return { ok: true as const };
}

export async function allocateToInvoice(db: Db, invoiceId: string, amount: number, key: string) {
  try {
    await db.transaction(async (tx) => {
      const payment = await tx.query<{ id: string }>(
        `INSERT INTO payments (id, amount_pence, paid_on, reference, idempotency_key)
         VALUES ($1, $2, CURRENT_DATE, $3, $3)
         ON CONFLICT (idempotency_key) DO NOTHING
         RETURNING id`,
        [randomUUID(), amount, key],
      );
      const paymentId =
        payment.rows[0]?.id ??
        (await tx.query<{ id: string }>(`SELECT id FROM payments WHERE idempotency_key = $1`, [key])).rows[0].id;
      const already = await tx.query(`SELECT 1 FROM allocations WHERE payment_id = $1 AND invoice_id = $2`, [
        paymentId,
        invoiceId,
      ]);
      if (already.rows.length) return;
      await tx.query(
        `INSERT INTO allocations (id, payment_id, invoice_id, amount_pence) VALUES (gen_random_uuid(), $1, $2, $3)`,
        [paymentId, invoiceId, amount],
      );
    });
    return { ok: true as const };
  } catch (error) {
    if (pgCode(error) === "23514" || (error instanceof Error && error.message.includes("allocation"))) {
      return { ok: false as const, error: "That allocation is more than the open balance." };
    }
    return { ok: false as const, error: "The allocation was not saved." };
  }
}

export async function proposeAdjustment(
  db: Db,
  accountId: string,
  invoiceId: string,
  amount: number,
  reason: string,
  key: string,
) {
  const actor = await loadActor(db, accountId);
  if (!actor?.grants.some((grant) => !grant.revoked && grant.role === "billing")) {
    return { ok: false as const, error: "You do not have access to that record." };
  }
  const adjustmentId = randomUUID();
  await db.query(
    `INSERT INTO adjustments (id, invoice_id, amount_pence, reason, status, maker_account_id, idempotency_key)
     VALUES ($1, $2, $3, $4, 'pending', $5, $6)
     ON CONFLICT (idempotency_key) DO NOTHING`,
    [adjustmentId, invoiceId, amount, reason, accountId, key],
  );
  return { ok: true as const, id: adjustmentId };
}

export async function approveAdjustment(db: Db, accountId: string, adjustmentId: string) {
  const actor = await loadActor(db, accountId);
  const rows = await db.query<{ maker_account_id: string; invoice_id: string; amount_pence: number }>(
    `SELECT maker_account_id, invoice_id, amount_pence FROM adjustments WHERE id = $1`,
    [adjustmentId],
  );
  const adjustment = rows.rows[0];
  if (!adjustment || !actor) return { ok: false as const, error: "That change was not found." };
  const decision = canApproveFinance(actor, adjustment.maker_account_id);
  if (!decision.ok) return decision;
  const before = await db.query<{ amount_pence: number }>(`SELECT amount_pence FROM invoices WHERE id = $1`, [
    adjustment.invoice_id,
  ]);
  await db.query(
    `UPDATE adjustments SET status = 'approved', checker_account_id = $2 WHERE id = $1 AND status = 'pending'`,
    [adjustmentId, accountId],
  );
  const after = await db.query<{ amount_pence: number }>(`SELECT amount_pence FROM invoices WHERE id = $1`, [
    adjustment.invoice_id,
  ]);
  return { ok: true as const, invoiceUnchanged: before.rows[0].amount_pence === after.rows[0].amount_pence };
}

export async function tryRewriteIssuedInvoice(db: Db, invoiceId: string, amount: number) {
  try {
    await db.query(`UPDATE invoices SET amount_pence = $2 WHERE id = $1`, [amount, invoiceId]);
    return { ok: true as const };
  } catch (error) {
    return { ok: false as const, error: error instanceof Error ? error.message : "Update failed." };
  }
}

export async function assignRole(db: Db, actorId: string, targetId: string, role: Role) {
  const actor = await loadActor(db, actorId);
  if (!actor) return { ok: false as const, error: "Sign in required." };
  const decision = canAssignRole(actor);
  if (!decision.ok) return decision;
  try {
    await withAccount(db, actorId, (tx) =>
      tx.query(
        `INSERT INTO role_grants (id, account_id, role, scope_type, starts_on)
         VALUES (gen_random_uuid(), $1, $2, 'global', CURRENT_DATE)`,
        [targetId, role],
      ),
    );
    return { ok: true as const };
  } catch (error) {
    return { ok: false as const, error: error instanceof Error ? error.message : "The role was not saved." };
  }
}

export async function forceGrantInsert(db: Db, actorId: string, targetId: string, role: Role) {
  try {
    await withAccount(db, actorId, (tx) =>
      tx.query(
        `INSERT INTO role_grants (id, account_id, role, scope_type, starts_on)
         VALUES (gen_random_uuid(), $1, $2, 'global', CURRENT_DATE)`,
        [targetId, role],
      ),
    );
    return { ok: true as const };
  } catch (error) {
    return { ok: false as const, error: error instanceof Error ? error.message : "denied" };
  }
}

export async function revokeAccess(db: Db, actorId: string, targetId: string) {
  const actor = await loadActor(db, actorId);
  if (!actor || !canAssignRole(actor).ok) return { ok: false as const, error: "You do not have access to that record." };
  await db.query(`UPDATE role_grants SET revoked_at = now() WHERE account_id = $1 AND revoked_at IS NULL`, [targetId]);
  await db.query(`UPDATE sessions SET revoked_at = now() WHERE account_id = $1 AND revoked_at IS NULL`, [targetId]);
  await db.query(`UPDATE accounts SET status = 'disabled', updated_at = now() WHERE id = $1`, [targetId]);
  return { ok: true as const };
}

export async function invite(db: Db, actorId: string, email: string, role: Role, partyId: string) {
  const actor = await loadActor(db, actorId);
  if (!actor || !canAssignRole(actor).ok) return { ok: false as const, error: "You do not have access to that record." };
  const party = await db.query(`SELECT id FROM parties WHERE id = $1 AND archived_at IS NULL`, [partyId]);
  if (!party.rows.length) return { ok: false as const, error: "Invite an existing verified relationship. An email match is not enough." };
  const token = randomBytes(24).toString("base64url");
  await db.query(
    `INSERT INTO invitations (id, email, role, party_id, token_hash, expires_at)
     VALUES ($1, $2, $3, $4, $5, now() + interval '7 days')`,
    [randomUUID(), email, role, partyId, tokenHash(token)],
  );
  await db.query(
    `INSERT INTO notification_outbox (trigger_key, channel, recipient, subject, body)
     VALUES ($1, 'staging', $2, 'Activation', $3)`,
    [`invite:${tokenHash(token)}`, email, `Development activation token ${token}`],
  );
  return { ok: true as const, token };
}

export async function activate(db: Db, token: string, password: string) {
  const rows = await db.query<{ id: string; email: string; role: string; party_id: string; used_at: string | null; expires_at: string }>(
    `SELECT id, email, role, party_id, used_at::text, expires_at::text FROM invitations WHERE token_hash = $1`,
    [tokenHash(token)],
  );
  const invitation = rows.rows[0];
  if (!invitation || invitation.used_at || new Date(invitation.expires_at).getTime() < Date.now()) {
    return { ok: false as const, error: "That activation link has already been used or has expired." };
  }
  const passwordHash = await hashPassword(password);
  await db.transaction(async (tx) => {
    const claimed = await tx.query(
      `UPDATE invitations SET used_at = now() WHERE id = $1 AND used_at IS NULL RETURNING id`,
      [invitation.id],
    );
    if (!claimed.rows.length) throw new Error("used");
    await tx.query(
      `INSERT INTO accounts (id, party_id, email, password_hash, display_name, kind, status)
       VALUES ($1, $2, $3, $4, $3, 'landlord', 'active')
       ON CONFLICT (email) DO NOTHING`,
      [randomUUID(), invitation.party_id, invitation.email, passwordHash],
    );
  });
  return { ok: true as const };
}

export async function requestPasswordReset(db: Db, email: string) {
  const rows = await db.query<{ id: string }>(`SELECT id FROM accounts WHERE lower(email) = lower($1) AND status = 'active'`, [
    email,
  ]);
  if (!rows.rows[0]) return { ok: true as const, notified: false };
  const token = randomBytes(24).toString("base64url");
  await db.query(
    `INSERT INTO password_resets (id, account_id, token_hash, expires_at) VALUES ($1, $2, $3, now() + interval '1 hour')`,
    [randomUUID(), rows.rows[0].id, tokenHash(token)],
  );
  await db.query(
    `INSERT INTO notification_outbox (trigger_key, channel, recipient, subject, body)
     VALUES ($1, 'staging', $2, 'Password reset', $3)`,
    [`reset:${tokenHash(token)}`, email, `Development reset token ${token}`],
  );
  return { ok: true as const, notified: true, token };
}

export async function resetPassword(db: Db, token: string, password: string) {
  const rows = await db.query<{ id: string; account_id: string; used_at: string | null }>(
    `SELECT id, account_id, used_at::text FROM password_resets WHERE token_hash = $1 AND expires_at > now()`,
    [tokenHash(token)],
  );
  const reset = rows.rows[0];
  if (!reset || reset.used_at) return { ok: false as const, error: "That reset link has already been used or has expired." };
  const passwordHash = await hashPassword(password);
  await db.transaction(async (tx) => {
    const claimed = await tx.query(`UPDATE password_resets SET used_at = now() WHERE id = $1 AND used_at IS NULL RETURNING id`, [
      reset.id,
    ]);
    if (!claimed.rows.length) throw new Error("used");
    await tx.query(`UPDATE accounts SET password_hash = $2, updated_at = now() WHERE id = $1`, [reset.account_id, passwordHash]);
    await tx.query(`UPDATE sessions SET revoked_at = now() WHERE account_id = $1 AND revoked_at IS NULL`, [reset.account_id]);
  });
  return { ok: true as const };
}

export async function searchParties(db: Db, term: string) {
  const like = `%${term.replace(/[%_]/g, "")}%`;
  return db.query<{ id: string; display_name: string; properties: string }>(
    `SELECT p.id, p.display_name, count(pp.id)::text AS properties
     FROM parties p
     LEFT JOIN property_parties pp ON pp.party_id = p.id AND pp.ended_on IS NULL
     WHERE p.display_name ILIKE $1 OR p.id::text = $2
        OR EXISTS (SELECT 1 FROM contact_methods c WHERE c.party_id = p.id AND c.value ILIKE $1)
        OR EXISTS (
          SELECT 1 FROM properties pr JOIN property_parties link ON link.property_id = pr.id AND link.party_id = p.id
          WHERE pr.reference ILIKE $1 OR pr.address_line ILIKE $1 OR pr.postcode ILIKE $1
        )
     GROUP BY p.id
     ORDER BY p.display_name
     LIMIT 20`,
    [like, term],
  );
}

export async function convertEnquiry(db: Db, actorId: string, enquiryId: string, name: string) {
  const actor = await loadActor(db, actorId);
  if (!actor?.grants.some((grant) => !grant.revoked && grant.role === "administrator")) {
    return { ok: false as const, error: "You do not have access to that record." };
  }
  return db.transaction(async (tx) => {
    const enquiry = await tx.query<{ source: string; request_id: string; party_id: string | null }>(
      `SELECT source, request_id, party_id FROM enquiries WHERE id = $1 FOR UPDATE`,
      [enquiryId],
    );
    if (!enquiry.rows[0]) return { ok: false as const, error: "That enquiry was not found." };
    const partyId = enquiry.rows[0].party_id ?? randomUUID();
    if (!enquiry.rows[0].party_id) {
      await tx.query(
        `INSERT INTO parties (id, kind, display_name, organisation_role, source_reference)
         VALUES ($1, 'person', $2, 'prospect', $3)`,
        [partyId, name, enquiry.rows[0].request_id],
      );
    }
    await tx.query(
      `UPDATE enquiries SET status = 'converted', party_id = $2, updated_at = now() WHERE id = $1`,
      [enquiryId, partyId],
    );
    const saved = await tx.query<{ source: string; properties: string }>(
      `SELECT e.source, count(pp.id)::text AS properties
       FROM enquiries e
       LEFT JOIN property_parties pp ON pp.party_id = e.party_id
       WHERE e.id = $1
       GROUP BY e.source`,
      [enquiryId],
    );
    return { ok: true as const, source: saved.rows[0].source, properties: Number(saved.rows[0].properties) };
  });
}

export async function readObject(key: string): Promise<Buffer> {
  return readFileSync(path.join(/* turbopackIgnore: true */ objectDir(), key));
}

export { pgCode };
