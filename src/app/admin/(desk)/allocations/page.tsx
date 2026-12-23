import { RecordTable } from "@/components/record-table";
import { officeCounts } from "@/lib/office";
import { currentActor } from "@/lib/session";
import { getDb } from "@/lib/db";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const counts = await officeCounts(actor);
  const rows = await getDb().then((db) =>
    db.query<{ address_line: string; borough: string; status: string; suitability: string; id: string }>(
      `SELECT p.id, p.address_line, p.borough, pr.status, pr.suitability
       FROM property_profiles pr JOIN properties p ON p.id = pr.property_id
       ORDER BY pr.status, p.address_line`,
    ),
  );
  return (
    <>
      <h1>Allocations</h1>
      <p>Available, reserved, occupied and void homes. Closest borough is taken from the property record.</p>
      <div className="cards">
        <div className="card"><strong>{counts.available}</strong><p>Available</p></div>
        <div className="card"><strong>{counts.reserved}</strong><p>Reserved</p></div>
        <div className="card"><strong>{counts.occupied}</strong><p>Occupied</p></div>
        <div className="card"><strong>{counts.void}</strong><p>Void</p></div>
      </div>
      <RecordTable
        caption="Stock"
        columns={["Status", "Property", "Borough", "Suitability"]}
        rows={rows.rows.map((row) => [
          row.status,
          { href: `/admin/properties/${row.id}`, label: row.address_line },
          row.borough,
          row.suitability,
        ])}
      />
    </>
  );
}
