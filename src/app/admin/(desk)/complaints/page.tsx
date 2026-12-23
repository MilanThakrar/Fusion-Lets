import { RecordTable } from "@/components/record-table";
import { complaintAction } from "@/app/office-actions";
import { formatUkDate } from "@/lib/dates";
import { canWriteOps, complaintRows } from "@/lib/office";
import { currentActor } from "@/lib/session";
import { getDb } from "@/lib/db";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const rows = await complaintRows(actor);
  const landlords = await getDb().then((db) =>
    db.query<{ id: string; display_name: string }>(`SELECT id, display_name FROM parties WHERE organisation_role = 'landlord' ORDER BY display_name`),
  );
  const homes = await getDb().then((db) => db.query<{ id: string; address_line: string }>(`SELECT id, address_line FROM properties ORDER BY address_line`));
  return (
    <>
      <h1>Complaints</h1>
      <RecordTable
        caption="Logged complaints"
        columns={["Reference", "Landlord", "Property", "Opened", "Status", "Summary"]}
        rows={rows.rows.map((row) => [
          row.reference,
          row.landlord ?? "—",
          row.address_line ?? "—",
          formatUkDate(row.opened_on),
          row.status,
          row.summary,
        ])}
      />
      {canWriteOps(actor) ? (
        <form action={complaintAction} className="card">
          <h2>Log a complaint</h2>
          <div className="fields">
            <label htmlFor="partyId">
              Landlord
              <select id="partyId" name="partyId">
                {landlords.rows.map((person) => (
                  <option key={person.id} value={person.id}>{person.display_name}</option>
                ))}
              </select>
            </label>
            <label htmlFor="propertyId">
              Property
              <select id="propertyId" name="propertyId">
                {homes.rows.map((home) => (
                  <option key={home.id} value={home.id}>{home.address_line}</option>
                ))}
              </select>
            </label>
            <label className="full" htmlFor="summary">Summary<textarea id="summary" name="summary" required /></label>
          </div>
          <button className="btn dark" type="submit">Save complaint</button>
        </form>
      ) : null}
    </>
  );
}
