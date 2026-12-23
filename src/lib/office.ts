import "server-only";
import { randomUUID } from "node:crypto";
import type { Actor } from "./authz";
import { addDays, diffDays, londonToday } from "./dates";
import { getDb } from "./db";
import { ageOn } from "./office-rules";
import { withAccount } from "./store";
import type { Db } from "./sql";

export { ageOn, boroughFromPostcode, daysInMonth, partMonthPence } from "./office-rules";

export function isStaffActor(actor: Actor): boolean {
  return actor.grants.some(
    (grant) =>
      !grant.revoked &&
      ["administrator", "property_manager", "compliance", "billing", "finance_approver", "management"].includes(grant.role),
  );
}

export function canWriteOps(actor: Actor): boolean {
  return actor.grants.some((grant) => !grant.revoked && (grant.role === "administrator" || grant.role === "property_manager"));
}

export function canReadLandlordMoney(actor: Actor): boolean {
  return actor.grants.some(
    (grant) =>
      !grant.revoked &&
      (grant.role === "administrator" || grant.role === "billing" || grant.role === "finance_approver" || grant.role === "management"),
  );
}

async function staffQuery<T>(actor: Actor, sql: string, params: unknown[] = []) {
  const db = await getDb();
  return withAccount(db, actor.accountId, (tx) => tx.query<T>(sql, params));
}

export async function officeCounts(actor: Actor) {
  const rows = await staffQuery<{ status: string; count: string }>(
    actor,
    `SELECT status, count(*)::text AS count FROM property_profiles GROUP BY status`,
  );
  const map = Object.fromEntries(rows.rows.map((row) => [row.status, Number(row.count)]));
  return {
    available: map.available ?? 0,
    reserved: map.reserved ?? 0,
    occupied: (map.let ?? 0) + (map.let_utilities ?? 0),
    void: map.void ?? 0,
    handback: map.handback ?? 0,
  };
}

export async function availabilityRows(actor: Actor, borough?: string) {
  return staffQuery<{
    id: string;
    reference: string;
    address_line: string;
    borough: string;
    postcode: string;
    beds: number;
    status: string;
    features: string;
    bills_included: boolean;
    ground_floor: boolean;
    key_safe: string | null;
    nightly_rate_pence: number | null;
  }>(
    actor,
    `SELECT p.id, p.reference, p.address_line, p.borough, p.postcode, p.beds, pr.status, pr.features,
            pr.bills_included, pr.ground_floor, pr.key_safe,
            (SELECT nightly_rate_pence FROM council_rates r
              JOIN councils c ON c.id = r.council_id
              WHERE c.borough = p.borough AND r.beds = p.beds
              ORDER BY r.starts_on DESC LIMIT 1) AS nightly_rate_pence
     FROM properties p
     JOIN property_profiles pr ON pr.property_id = p.id
     WHERE pr.status IN ('available', 'reserved')
       AND ($1::text IS NULL OR p.borough = $1)
     ORDER BY p.borough, p.address_line`,
    [borough || null],
  );
}

export async function councilRows(actor: Actor) {
  return staffQuery<{
    id: string;
    name: string;
    borough: string;
    booking_email: string | null;
    billing_email: string | null;
    contacts: string;
  }>(
    actor,
    `SELECT c.id, c.name, c.borough, c.booking_email, c.billing_email,
            COALESCE(string_agg(cc.display_name || ' (' || cc.role || ')', ', '), '—') AS contacts
     FROM councils c
     LEFT JOIN council_contacts cc ON cc.council_id = c.id
     GROUP BY c.id
     ORDER BY c.name`,
  );
}

export async function bookingFormRows(actor: Actor) {
  return staffQuery<{
    id: string;
    reference: string;
    status: string;
    address_line: string;
    property_id: string;
    council: string | null;
    missing_fields: string | null;
    received_on: string | null;
  }>(
    actor,
    `SELECT f.id, f.reference, f.status, p.address_line, p.id AS property_id, c.name AS council,
            f.missing_fields, f.received_on::text
     FROM booking_forms f
     JOIN properties p ON p.id = f.property_id
     LEFT JOIN councils c ON c.id = f.council_id
     ORDER BY f.created_at DESC`,
  );
}

export async function bookingFormMembers(actor: Actor, formId: string) {
  const today = londonToday();
  const rows = await staffQuery<{ display_name: string; date_of_birth: string; relationship: string }>(
    actor,
    `SELECT display_name, date_of_birth::text, relationship FROM booking_form_members WHERE form_id = $1 ORDER BY date_of_birth`,
    [formId],
  );
  return rows.rows.map((row) => ({ ...row, age: ageOn(row.date_of_birth, today) }));
}

export async function voidRows(actor: Actor) {
  const today = londonToday();
  const rows = await staffQuery<{
    id: string;
    property_id: string;
    address_line: string;
    status: string;
    departed_on: string | null;
    target_ready_on: string | null;
    delay_reason: string | null;
    repair_delay_days: number;
    cost_pence: number;
    manager_signed_off: boolean;
    open_tasks: string;
  }>(
    actor,
    `SELECT v.id, v.property_id, p.address_line, v.status, v.departed_on::text, v.target_ready_on::text,
            v.delay_reason, v.repair_delay_days, v.cost_pence, v.manager_signed_off,
            (SELECT count(*)::text FROM void_tasks t WHERE t.void_id = v.id AND t.status = 'open') AS open_tasks
     FROM voids v JOIN properties p ON p.id = v.property_id
     ORDER BY v.departed_on NULLS LAST`,
  );
  return rows.rows.map((row) => {
    const age = row.departed_on ? diffDays(row.departed_on, today) : 0;
    const alert = age >= 21 ? "21 days" : age >= 14 ? "14 days" : age >= 7 ? "7 days" : "—";
    return { ...row, age, alert };
  });
}

export async function utilityRows(actor: Actor) {
  return staffQuery<{
    address_line: string;
    property_id: string;
    kind: string;
    provider: string;
    responsible: string;
    account_reference: string | null;
    bills_paid_note: string | null;
    reading: string | null;
  }>(
    actor,
    `SELECT p.address_line, p.id AS property_id, u.kind, u.name AS provider, pu.responsible,
            pu.account_reference, pu.bills_paid_note,
            (SELECT reading_value FROM meter_readings m
              WHERE m.property_id = p.id AND m.utility_kind = u.kind
              ORDER BY m.taken_on DESC LIMIT 1) AS reading
     FROM property_utilities pu
     JOIN properties p ON p.id = pu.property_id
     JOIN utility_providers u ON u.id = pu.provider_id
     WHERE pu.ended_on IS NULL
     ORDER BY p.address_line, u.kind`,
  );
}

export async function landlordOffice(actor: Actor, partyId: string) {
  const grade = await staffQuery<{ grade: string; reason: string; graded_on: string }>(
    actor,
    `SELECT grade, reason, graded_on::text FROM landlord_grades WHERE party_id = $1 ORDER BY graded_on DESC LIMIT 1`,
    [partyId],
  );
  const complaints = await staffQuery<{ reference: string; summary: string; status: string; opened_on: string }>(
    actor,
    `SELECT reference, summary, status, opened_on::text FROM complaints WHERE party_id = $1 ORDER BY opened_on DESC`,
    [partyId],
  );
  const ledger = canReadLandlordMoney(actor)
    ? await staffQuery<{ period_start: string; days: number; daily_rate_pence: number; amount_pence: number; note: string; address_line: string }>(
        actor,
        `SELECT l.period_start::text, l.days, l.daily_rate_pence, l.amount_pence, l.note, p.address_line
         FROM landlord_ledger l JOIN properties p ON p.id = l.property_id
         WHERE l.party_id = $1 ORDER BY l.period_start DESC`,
        [partyId],
      )
    : { rows: [] };
  return { grade: grade.rows[0] ?? null, complaints: complaints.rows, ledger: ledger.rows };
}

export async function searchOffice(actor: Actor, term: string) {
  const like = `%${term}%`;
  return staffQuery<{ kind: string; id: string; label: string; detail: string }>(
    actor,
    `SELECT 'property' AS kind, id, address_line AS label, reference || ' · ' || postcode AS detail
       FROM properties WHERE address_line ILIKE $1 OR reference ILIKE $1 OR postcode ILIKE $1
     UNION ALL
     SELECT 'contact', id, display_name, COALESCE(organisation_role, kind)
       FROM parties WHERE display_name ILIKE $1
     UNION ALL
     SELECT 'council', id, name, borough FROM councils WHERE name ILIKE $1
     LIMIT 30`,
    [like],
  );
}

export async function diaryRows(actor: Actor) {
  return staffQuery<{ title: string; kind: string; starts_on: string; address_line: string | null }>(
    actor,
    `SELECT d.title, d.kind, d.starts_on::text, p.address_line
     FROM diary_events d LEFT JOIN properties p ON p.id = d.property_id
     ORDER BY d.starts_on`,
  );
}

export async function keyRows(actor: Actor) {
  return staffQuery<{ address_line: string; property_id: string; label: string; location: string; holder: string; status: string; updated_on: string }>(
    actor,
    `SELECT p.address_line, p.id AS property_id, k.label, k.location, k.holder, k.status, k.updated_on::text
     FROM keys_held k JOIN properties p ON p.id = k.property_id
     ORDER BY p.address_line`,
  );
}

export async function handbackRows(actor: Actor) {
  return staffQuery<{ id: string; address_line: string; property_id: string; status: string; agreed_on: string | null; open_finance: boolean; notes: string | null }>(
    actor,
    `SELECT h.id, p.address_line, p.id AS property_id, h.status, h.agreed_on::text, h.open_finance, h.notes
     FROM handbacks h JOIN properties p ON p.id = h.property_id
     ORDER BY h.agreed_on NULLS LAST`,
  );
}

export async function complaintRows(actor: Actor) {
  return staffQuery<{ reference: string; summary: string; status: string; opened_on: string; address_line: string | null; landlord: string | null }>(
    actor,
    `SELECT c.reference, c.summary, c.status, c.opened_on::text, p.address_line, party.display_name AS landlord
     FROM complaints c
     LEFT JOIN properties p ON p.id = c.property_id
     LEFT JOIN parties party ON party.id = c.party_id
     ORDER BY c.opened_on DESC`,
  );
}

export async function workOrderRows(actor: Actor) {
  return staffQuery<{
    repair: string;
    title: string;
    status: string;
    visit_on: string | null;
    cost_pence: number | null;
    address_line: string;
    sla_due_on: string | null;
    responsibility: string | null;
    priority: string;
    approval_limit_pence: number;
  }>(
    actor,
    `SELECT r.reference AS repair, r.title, w.status, w.visit_on::text, w.cost_pence, p.address_line, r.sla_due_on::text,
            r.responsibility, r.priority, r.approval_limit_pence
     FROM work_orders w
     JOIN repairs r ON r.id = w.repair_id
     JOIN properties p ON p.id = r.property_id
     ORDER BY w.created_at DESC`,
  );
}

export async function rechargeRows(actor: Actor) {
  return staffQuery<{ address_line: string; property_id: string; repair: string | null; amount_pence: number; reason: string; status: string; raised_on: string }>(
    actor,
    `SELECT p.address_line, p.id AS property_id, r.reference AS repair, c.amount_pence, c.reason, c.status, c.raised_on::text
     FROM landlord_recharges c
     JOIN properties p ON p.id = c.property_id
     LEFT JOIN repairs r ON r.id = c.repair_id
     ORDER BY c.raised_on DESC`,
  );
}

export async function rentReviewRows(actor: Actor) {
  return staffQuery<{ address_line: string; agreement_id: string; due_on: string; status: string; proposed_pence: number | null }>(
    actor,
    `SELECT p.address_line, a.id AS agreement_id, rv.due_on::text, rv.status, rv.proposed_pence
     FROM rent_reviews rv
     JOIN landlord_agreements a ON a.id = rv.agreement_id
     JOIN properties p ON p.id = a.property_id
     ORDER BY rv.due_on`,
  );
}

export async function noticeRows(actor: Actor) {
  return staffQuery<{ address_line: string; property_id: string; kind: string; received_on: string; ends_on: string | null; council_confirmed: boolean }>(
    actor,
    `SELECT p.address_line, p.id AS property_id, n.kind, n.received_on::text, n.ends_on::text, n.council_confirmed
     FROM notices n JOIN properties p ON p.id = n.property_id
     ORDER BY n.received_on DESC`,
  );
}

export async function profileFor(actor: Actor, propertyId: string) {
  const rows = await staffQuery<{
    status: string;
    bills_included: boolean;
    ground_floor: boolean;
    key_safe: string | null;
    features: string;
    suitability: string;
    office: string;
  }>(actor, `SELECT status, bills_included, ground_floor, key_safe, features, suitability, office FROM property_profiles WHERE property_id = $1`, [
    propertyId,
  ]);
  return rows.rows[0] ?? null;
}

async function audit(db: Db, actorId: string, action: string, objectType: string, objectId: string, summary: string) {
  await db.query(
    `INSERT INTO audit_events (actor_id, action, object_type, object_id, summary) VALUES ($1, $2, $3, $4, $5)`,
    [actorId, action, objectType, objectId, summary],
  );
}

async function stage(db: Db, key: string, recipient: string, subject: string, body: string) {
  await db.query(
    `INSERT INTO notification_outbox (trigger_key, channel, recipient, subject, body, state)
     VALUES ($1, 'staging', $2, $3, $4, 'pending')
     ON CONFLICT (trigger_key) DO NOTHING`,
    [key, recipient, subject, body],
  );
}

export async function makeAvailable(actor: Actor, propertyId: string) {
  if (!canWriteOps(actor)) return { ok: false as const, error: "You do not have access to that record." };
  const db = await getDb();
  await db.query(`UPDATE property_profiles SET status = 'available', live_on = $2, marketing_ready = true, updated_at = now() WHERE property_id = $1`, [
    propertyId,
    londonToday(),
  ]);
  await db.query(
    `INSERT INTO property_status_history (id, property_id, to_status, reason, actor_id) VALUES ($1, $2, 'available', 'Made live on the availability list.', $3)`,
    [randomUUID(), propertyId, actor.accountId],
  );
  await audit(db, actor.accountId, "make_available", "property", propertyId, "Property made live on the council availability list.");
  return { ok: true as const };
}

export async function reserveProperty(actor: Actor, propertyId: string, councilId: string) {
  if (!canWriteOps(actor)) return { ok: false as const, error: "You do not have access to that record." };
  const db = await getDb();
  const today = londonToday();
  try {
    await db.query(
      `INSERT INTO reservations (id, property_id, council_id, reserved_on, expires_on, status, notes)
       VALUES ($1, $2, $3, $4, $5, 'held', 'Held pending booking confirmation.')`,
      [randomUUID(), propertyId, councilId, today, addDays(today, 7)],
    );
  } catch {
    return { ok: false as const, error: "This home already has a held reservation." };
  }
  await db.query(`UPDATE property_profiles SET status = 'reserved', updated_at = now() WHERE property_id = $1`, [propertyId]);
  await audit(db, actor.accountId, "reserve", "property", propertyId, "Property reserved pending booking confirmation.");
  return { ok: true as const };
}

export async function generateAvailabilityList(actor: Actor, borough: string) {
  if (!canWriteOps(actor) && !actor.grants.some((grant) => !grant.revoked && grant.role === "administrator")) {
    return { ok: false as const, error: "You do not have access to that record." };
  }
  const db = await getDb();
  const snapshotId = randomUUID();
  const today = londonToday();
  await db.query(
    `INSERT INTO availability_snapshots (id, generated_on, generated_by, borough, notes)
     VALUES ($1, $2, $3, $4, 'Council availability list. Staging only.')`,
    [snapshotId, today, actor.accountId, borough || null],
  );
  const homes = await availabilityRows(actor, borough || undefined);
  for (const home of homes.rows.filter((row) => row.status === "available")) {
    await db.query(
      `INSERT INTO availability_lines (id, snapshot_id, property_id, status, beds, features, compliance_ok, nightly_rate_pence)
       VALUES ($1, $2, $3, $4, $5, $6, true, $7)`,
      [randomUUID(), snapshotId, home.id, home.status, home.beds, home.features, home.nightly_rate_pence],
    );
  }
  const council = await db.query<{ booking_email: string | null }>(`SELECT booking_email FROM councils WHERE borough = $1 LIMIT 1`, [borough]);
  await stage(
    db,
    `availability:${borough}:${today}`,
    council.rows[0]?.booking_email ?? "leases@fusionlets.example",
    `Availability list for ${borough || "all boroughs"}`,
    `${homes.rows.filter((row) => row.status === "available").length} homes ready to offer. Staging only. No email was sent.`,
  );
  return { ok: true as const, count: homes.rows.filter((row) => row.status === "available").length };
}

export async function captureBookingForm(
  actor: Actor,
  input: { propertyId: string; councilId: string; leadName: string; leadDob: string; memberName: string; memberDob: string },
) {
  if (!canWriteOps(actor)) return { ok: false as const, error: "You do not have access to that record." };
  if (!input.leadName || !input.leadDob) return { ok: false as const, error: "Lead name and date of birth are required." };
  const db = await getDb();
  const formId = randomUUID();
  const reference = `BF-${Date.now().toString().slice(-6)}`;
  const missing = input.memberName && !input.memberDob ? "Household date of birth" : null;
  await db.query(
    `INSERT INTO booking_forms (id, property_id, council_id, reference, status, household_size, received_on, missing_fields)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [formId, input.propertyId, input.councilId, reference, missing ? "incomplete" : "received", input.memberName ? 2 : 1, londonToday(), missing],
  );
  await db.query(
    `INSERT INTO booking_form_members (id, form_id, display_name, date_of_birth, relationship) VALUES ($1, $2, $3, $4, 'lead')`,
    [randomUUID(), formId, input.leadName, input.leadDob],
  );
  if (input.memberName && input.memberDob) {
    await db.query(
      `INSERT INTO booking_form_members (id, form_id, display_name, date_of_birth, relationship) VALUES ($1, $2, $3, $4, 'household')`,
      [randomUUID(), formId, input.memberName, input.memberDob],
    );
  }
  await stage(db, `booking-form:${formId}`, "leases@fusionlets.example", `Booking form ${reference} received`, "Leases inbox notified. Staging only.");
  await stage(db, `booking-accounts:${formId}`, "accounts@fusionlets.example", `Set up occupancy billing for ${reference}`, "Accounts notified. Staging only.");
  return { ok: true as const, reference };
}

export async function confirmMoveIn(actor: Actor, propertyId: string) {
  if (!canWriteOps(actor)) return { ok: false as const, error: "You do not have access to that record." };
  const db = await getDb();
  const profile = await db.query<{ bills_included: boolean }>(`SELECT bills_included FROM property_profiles WHERE property_id = $1`, [propertyId]);
  const status = profile.rows[0]?.bills_included ? "let_utilities" : "let";
  await db.query(`UPDATE property_profiles SET status = $2, updated_at = now() WHERE property_id = $1`, [propertyId, status]);
  await db.query(
    `INSERT INTO occupancy_events (id, property_id, kind, happened_on, notes) VALUES ($1, $2, 'check_in', $3, 'Move-in confirmed.')`,
    [randomUUID(), propertyId, londonToday()],
  );
  await db.query(`UPDATE reservations SET status = 'converted' WHERE property_id = $1 AND status = 'held'`, [propertyId]);
  await db.query(
    `INSERT INTO tasks (id, property_id, kind, title, priority, due_on, status, reason, source_type)
     VALUES ($1, $2, 'check_in', 'Check-in declaration', 'Open', $3, 'open', 'Move-in confirmed.', 'occupancy')`,
    [randomUUID(), propertyId, londonToday()],
  );
  await stage(db, `move-in:${propertyId}:${londonToday()}`, "pm@fusionlets.example", "Move-in confirmed", "Property removed from the availability list. Staging only.");
  return { ok: true as const };
}

export async function confirmMoveOut(actor: Actor, propertyId: string, route: "void" | "handback") {
  if (!canWriteOps(actor)) return { ok: false as const, error: "You do not have access to that record." };
  const db = await getDb();
  const today = londonToday();
  await db.query(`UPDATE placements SET departed_on = $2, updated_at = now() WHERE property_id = $1 AND departed_on IS NULL`, [propertyId, today]);
  await db.query(
    `INSERT INTO occupancy_events (id, property_id, kind, happened_on, notes) VALUES ($1, $2, 'check_out', $3, 'Move-out confirmed.')`,
    [randomUUID(), propertyId, today],
  );
  await db.query(`UPDATE property_profiles SET status = $2, updated_at = now() WHERE property_id = $1`, [propertyId, route]);
  if (route === "void") {
    await db.query(
      `INSERT INTO voids (id, property_id, notice_source, notice_on, council_confirmed, departed_on, target_ready_on, status)
       VALUES ($1, $2, 'Move-out form', $3, true, $3, $4, 'open')`,
      [randomUUID(), propertyId, today, addDays(today, 14)],
    );
  } else {
    await db.query(
      `INSERT INTO handbacks (id, property_id, agreed_on, status, notes) VALUES ($1, $2, $3, 'planned', 'Routed from move-out because the contract is ending.')`,
      [randomUUID(), propertyId, today],
    );
  }
  await stage(db, `move-out:${propertyId}:${today}`, "accounts@fusionlets.example", "Occupancy billing end", "Confirmed departure recorded. Staging only.");
  return { ok: true as const };
}

export async function signOffVoid(actor: Actor, voidId: string) {
  if (!canWriteOps(actor)) return { ok: false as const, error: "You do not have access to that record." };
  const db = await getDb();
  const open = await db.query<{ count: string }>(`SELECT count(*)::text AS count FROM void_tasks WHERE void_id = $1 AND status = 'open'`, [voidId]);
  if (Number(open.rows[0]?.count ?? 0) > 0) {
    return { ok: false as const, error: "Release is blocked until works, cleaning and compliance tasks are closed." };
  }
  const row = await db.query<{ property_id: string }>(`SELECT property_id FROM voids WHERE id = $1`, [voidId]);
  if (!row.rows[0]) return { ok: false as const, error: "That void was not found." };
  await db.query(`UPDATE voids SET manager_signed_off = true, ready_on = $2, status = 'ready' WHERE id = $1`, [voidId, londonToday()]);
  await db.query(`UPDATE property_profiles SET status = 'available', marketing_ready = true, updated_at = now() WHERE property_id = $1`, [
    row.rows[0].property_id,
  ]);
  await stage(db, `void-ready:${voidId}`, "allocations@fusionlets.example", "Void ready for allocation", "Allocations notified. Staging only.");
  return { ok: true as const };
}

export async function recordMeter(actor: Actor, propertyId: string, kind: string, value: string) {
  if (!canWriteOps(actor)) return { ok: false as const, error: "You do not have access to that record." };
  if (!["gas", "electricity", "water"].includes(kind) || !value.trim()) {
    return { ok: false as const, error: "Enter a meter type and reading." };
  }
  const db = await getDb();
  await db.query(
    `INSERT INTO meter_readings (id, property_id, utility_kind, reading_value, taken_on, source)
     VALUES ($1, $2, $3, $4, $5, 'Staff entry')`,
    [randomUUID(), propertyId, kind, value.trim(), londonToday()],
  );
  return { ok: true as const };
}

export async function logComplaint(actor: Actor, partyId: string, propertyId: string, summary: string) {
  if (!canWriteOps(actor)) return { ok: false as const, error: "You do not have access to that record." };
  if (!summary.trim()) return { ok: false as const, error: "Enter a complaint summary." };
  const db = await getDb();
  const reference = `CMP-${Date.now().toString().slice(-4)}`;
  await db.query(
    `INSERT INTO complaints (id, party_id, property_id, reference, summary, status, opened_on)
     VALUES ($1, $2, $3, $4, $5, 'open', $6)`,
    [randomUUID(), partyId, propertyId, reference, summary.trim(), londonToday()],
  );
  return { ok: true as const, reference };
}

export async function logCommunication(actor: Actor, propertyId: string, body: string) {
  if (!canWriteOps(actor)) return { ok: false as const, error: "You do not have access to that record." };
  if (!body.trim()) return { ok: false as const, error: "Enter a note." };
  const db = await getDb();
  await db.query(
    `INSERT INTO communication_log (id, property_id, channel, body, language) VALUES ($1, $2, 'note', $3, 'English')`,
    [randomUUID(), propertyId, body.trim()],
  );
  return { ok: true as const };
}
