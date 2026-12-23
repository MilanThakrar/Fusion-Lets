import { notFound } from "next/navigation";
import { RecordTable } from "@/components/record-table";
import { Denied } from "@/components/states";
import { visibleIds } from "@/lib/desk";
import { formatUkDate } from "@/lib/dates";
import { getDb } from "@/lib/db";
import { formatPence } from "@/lib/money";
import { canReadLandlordMoney, landlordOffice } from "@/lib/office";
import { currentActor } from "@/lib/session";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const actor = await currentActor();
  const { id } = await params;
  if (!actor) return null;
  const db = await getDb();
  const allowed = await visibleIds(actor);
  const person = await db.query<{ display_name: string; organisation_role: string; email: string | null }>(
    `SELECT p.display_name, p.organisation_role,
            (SELECT value FROM contact_methods c WHERE c.party_id = p.id AND c.method = 'email' LIMIT 1) AS email
     FROM parties p WHERE p.id = $1 AND p.organisation_role = 'landlord'`,
    [id],
  );
  if (!person.rows[0]) notFound();
  const homes = await db.query<{ id: string; address_line: string; reference: string }>(
    `SELECT pr.id, pr.address_line, pr.reference
     FROM properties pr JOIN property_parties pp ON pp.property_id = pr.id
     WHERE pp.party_id = $1 AND pp.ended_on IS NULL
     ORDER BY pr.address_line`,
    [id],
  );
  const visible = homes.rows.filter((home) => allowed.has(home.id));
  if (!visible.length) return <Denied />;
  const office = await landlordOffice(actor, id);
  return (
    <>
      <h1>{person.rows[0].display_name}</h1>
      <p>{person.rows[0].email}</p>
      <p>{visible.length} properties in your scope.</p>
      {office.grade ? (
        <p>
          Responsiveness: <span className={`tag ${office.grade.grade}`}>{office.grade.grade}</span> · {office.grade.reason} · {formatUkDate(office.grade.graded_on)}
        </p>
      ) : null}
      <RecordTable
        caption="Properties"
        columns={["Address", "Reference"]}
        rows={visible.map((home) => [{ href: `/admin/properties/${home.id}`, label: home.address_line }, home.reference])}
      />
      <RecordTable
        caption="Complaints"
        columns={["Reference", "Opened", "Status", "Summary"]}
        rows={office.complaints.map((row) => [row.reference, formatUkDate(row.opened_on), row.status, row.summary])}
        empty="No complaints logged."
      />
      {canReadLandlordMoney(actor) ? (
        <RecordTable
          caption="Restricted landlord ledger"
          columns={["Property", "From", "Days", "Daily rate", "Amount", "Note"]}
          rows={office.ledger.map((row) => [
            row.address_line,
            formatUkDate(row.period_start),
            String(row.days),
            formatPence(Number(row.daily_rate_pence)),
            formatPence(Number(row.amount_pence)),
            row.note,
          ])}
          empty="No part-month lines."
        />
      ) : (
        <p>Landlord financial lines are limited to billing, finance and management.</p>
      )}
    </>
  );
}
