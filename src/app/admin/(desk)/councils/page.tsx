import { RecordTable } from "@/components/record-table";
import { councilRows } from "@/lib/office";
import { currentActor } from "@/lib/session";
import { getDb } from "@/lib/db";
import { formatPence } from "@/lib/money";
import { formatUkDate } from "@/lib/dates";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const councils = await councilRows(actor);
  const rates = await getDb().then((db) =>
    db.query<{ name: string; beds: number; nightly_rate_pence: number; starts_on: string }>(
      `SELECT c.name, r.beds, r.nightly_rate_pence, r.starts_on::text
       FROM council_rates r JOIN councils c ON c.id = r.council_id
       ORDER BY c.name, r.beds`,
    ),
  );
  const requirements = await getDb().then((db) =>
    db.query<{ name: string; kind: string; detail: string }>(
      `SELECT c.name, r.kind, r.detail FROM council_requirements r JOIN councils c ON c.id = r.council_id ORDER BY c.name`,
    ),
  );
  return (
    <>
      <h1>Councils</h1>
      <p>Designated contacts, escalation routes, dated rates and booking requirements.</p>
      <RecordTable
        caption="Council database"
        columns={["Council", "Borough", "Bookings", "Billing", "Contacts"]}
        rows={councils.rows.map((row) => [row.name, row.borough, row.booking_email ?? "—", row.billing_email ?? "—", row.contacts])}
      />
      <RecordTable
        caption="Rates"
        columns={["Council", "Beds", "Nightly", "From"]}
        rows={rates.rows.map((row) => [row.name, String(row.beds), formatPence(Number(row.nightly_rate_pence)), formatUkDate(row.starts_on)])}
      />
      <RecordTable
        caption="Requirements"
        columns={["Council", "Kind", "Detail"]}
        rows={requirements.rows.map((row) => [row.name, row.kind, row.detail])}
      />
    </>
  );
}
