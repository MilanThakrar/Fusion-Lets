import "server-only";
import type { Actor } from "./authz";
import { canReadReport } from "./authz";
import { formatUkDate } from "./dates";
import { getDb } from "./db";
import { formatPence } from "./money";
import { decemberSnapshot, propertiesFor, withAccount, workQueue } from "./store";
import type { Cell } from "@/components/record-table";

export async function visibleIds(actor: Actor): Promise<Set<string>> {
  const homes = await propertiesFor(await getDb(), actor.accountId);
  return new Set(homes.rows.map((row) => row.id));
}

function roles(actor: Actor): string[] {
  return actor.grants.filter((grant) => !grant.revoked).map((grant) => grant.role);
}

export async function landlordSummary(actor: Actor) {
  const db = await getDb();
  const homes = await propertiesFor(db, actor.accountId);
  const money = await withAccount(db, actor.accountId, (tx) =>
    tx.query<{ amount_pence: number }>(
      `SELECT amount_pence FROM payables WHERE period_start = '2026-12-01'`,
    ),
  );
  const total = money.rows.reduce((sum, row) => sum + Number(row.amount_pence), 0);
  return { homes: homes.rows, december: total, count: homes.rows.length };
}

export async function statementRows(actor: Actor): Promise<{ total: number; rows: Cell[][] }> {
  const db = await getDb();
  const result = await withAccount(db, actor.accountId, (tx) =>
    tx.query<{ period_start: string; amount_pence: number; status: string; address_line: string; reference: string; id: string }>(
      `SELECT p.period_start::text, p.amount_pence, p.status, pr.address_line, pr.reference, pr.id
       FROM payables p JOIN properties pr ON pr.id = p.property_id
       ORDER BY p.period_start DESC, pr.address_line`,
    ),
  );
  const december = result.rows
    .filter((row) => String(row.period_start).startsWith("2026-12"))
    .reduce((sum, row) => sum + Number(row.amount_pence), 0);
  return {
    total: december,
    rows: result.rows.map((row) => {
      const month = String(row.period_start).slice(0, 7);
      const when = month === "2026-12" ? "Dec 2026" : month === "2026-11" ? "Nov 2026" : formatUkDate(String(row.period_start));
      return [
        `${when} · ${row.reference}`,
        { href: `/landlord/properties/${row.id}`, label: row.address_line },
        formatPence(Number(row.amount_pence)),
        row.status === "paid" ? "Paid" : row.status,
      ];
    }),
  };
}

export async function visibleDocuments(actor: Actor, hrefBase: string) {
  const db = await getDb();
  const result = await withAccount(db, actor.accountId, (tx) =>
    tx.query<{ id: string; title: string; audience: string; address_line: string | null }>(
      `SELECT d.id, d.title, d.audience, p.address_line
       FROM documents d LEFT JOIN properties p ON p.id = d.property_id
       ORDER BY d.title`,
    ),
  );
  return result.rows.map((row) => [
    { href: `${hrefBase}/${row.id}`, label: row.title },
    row.address_line ?? "—",
    row.audience,
  ] as Cell[]);
}

export async function visibleRepairs(actor: Actor, hrefBase: string) {
  const db = await getDb();
  const result = await withAccount(db, actor.accountId, (tx) =>
    tx.query<{ id: string; reference: string; title: string; status: string; address_line: string }>(
      `SELECT r.id, r.reference, r.title, r.status, p.address_line
       FROM repairs r JOIN properties p ON p.id = r.property_id
       ORDER BY r.created_at DESC`,
    ),
  );
  return result.rows.map((row) => [
    { href: `${hrefBase}/${row.id}`, label: row.reference },
    row.title,
    row.status,
    row.address_line,
  ] as Cell[]);
}

export async function scopedQueue(actor: Actor) {
  const db = await getDb();
  const queue = await workQueue(db, "2026-12-17");
  const allowed = roles(actor);
  if (allowed.includes("administrator") || allowed.includes("management")) return queue;
  const scopes = new Set(actor.grants.filter((grant) => !grant.revoked && grant.scopeId).map((grant) => grant.scopeId));
  return { ...queue, items: queue.items.filter((item) => scopes.has(item.propertyId)) };
}

export async function portfolioSnapshot(actor: Actor) {
  if (!canReadReport(actor).ok) return null;
  return decemberSnapshot(await getDb());
}

export async function propertyRecord(actor: Actor, propertyId: string) {
  const db = await getDb();
  const visible = await withAccount(db, actor.accountId, (tx) =>
    tx.query<{ id: string; reference: string; address_line: string; postcode: string; borough: string }>(
      `SELECT id, reference, address_line, postcode, borough FROM properties WHERE id = $1`,
      [propertyId],
    ),
  );
  if (!visible.rows[0]) return null;
  const agreement = await db.query<{
    reference: string;
    starts_on: string;
    finish_on: string;
    rent_start: string;
    term_months: number;
    monthly_rent_pence: number;
    notice_days: number;
    landlord: string;
  }>(
    `SELECT a.reference, a.starts_on::text, a.finish_on::text, a.rent_start::text, a.term_months, a.monthly_rent_pence, a.notice_days, p.display_name AS landlord
     FROM landlord_agreements a
     JOIN agreement_parties ap ON ap.agreement_id = a.id
     JOIN parties p ON p.id = ap.party_id
     WHERE a.property_id = $1 AND a.archived_at IS NULL
     LIMIT 1`,
    [propertyId],
  );
  const booking = await db.query<{
    reference: string;
    council_name: string;
    starts_on: string;
    departs_on: string;
    nightly_rate_pence: number;
  }>(
    `SELECT reference, council_name, starts_on::text, departs_on::text, nightly_rate_pence
     FROM bookings WHERE property_id = $1 AND archived_at IS NULL
     ORDER BY departs_on DESC LIMIT 1`,
    [propertyId],
  );
  const staff = roles(actor).some((role) => role !== "landlord" && role !== "occupier");
  return {
    property: visible.rows[0],
    agreement: agreement.rows[0] ?? null,
    booking: staff ? booking.rows[0] ?? null : null,
  };
}

export async function partyDirectory() {
  const db = await getDb();
  return db.query<{ id: string; display_name: string; organisation_role: string; properties: string; email: string | null }>(
    `SELECT p.id, p.display_name, p.organisation_role, count(pp.id)::text AS properties,
            (SELECT value FROM contact_methods c WHERE c.party_id = p.id AND c.method = 'email' LIMIT 1) AS email
     FROM parties p
     LEFT JOIN property_parties pp ON pp.party_id = p.id AND pp.ended_on IS NULL
     GROUP BY p.id
     ORDER BY p.display_name`,
  );
}

export async function agreementRows() {
  const db = await getDb();
  const rows = await db.query<{
    id: string;
    address_line: string;
    landlord: string;
    starts_on: string;
    finish_on: string;
    term_months: number;
    monthly_rent_pence: number;
    property_id: string;
    landlord_id: string;
  }>(
    `SELECT a.id, pr.address_line, p.display_name AS landlord, a.starts_on::text, a.finish_on::text,
            a.term_months, a.monthly_rent_pence, pr.id AS property_id, p.id AS landlord_id
     FROM landlord_agreements a
     JOIN properties pr ON pr.id = a.property_id
     JOIN agreement_parties ap ON ap.agreement_id = a.id
     JOIN parties p ON p.id = ap.party_id
     WHERE a.archived_at IS NULL
     ORDER BY pr.address_line`,
  );
  return rows.rows;
}

export async function bookingRows() {
  const db = await getDb();
  const rows = await db.query<{
    id: string;
    reference: string;
    address_line: string;
    property_id: string;
    council_name: string;
    occupier: string | null;
    occupier_id: string | null;
    starts_on: string;
    departs_on: string;
  }>(
    `SELECT b.id, b.reference, pr.address_line, pr.id AS property_id, b.council_name,
            party.display_name AS occupier, party.id AS occupier_id, b.starts_on::text, b.departs_on::text
     FROM bookings b
     JOIN properties pr ON pr.id = b.property_id
     LEFT JOIN placements pl ON pl.booking_id = b.id AND pl.departed_on IS NULL
     LEFT JOIN placement_members m ON m.placement_id = pl.id AND m.ended_on IS NULL
     LEFT JOIN parties party ON party.id = m.party_id
     WHERE b.archived_at IS NULL
     ORDER BY b.reference`,
  );
  return rows.rows;
}

export { formatPence, formatUkDate };
