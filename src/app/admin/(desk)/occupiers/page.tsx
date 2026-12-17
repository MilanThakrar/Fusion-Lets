import { RecordTable } from "@/components/record-table";
import { Denied } from "@/components/states";
import { getDb } from "@/lib/db";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const allowed = actor.grants.some((grant) => !grant.revoked && (grant.role === "administrator" || grant.role === "property_manager"));
  if (!allowed) return <Denied />;
  const people = await getDb().then((db) =>
    db.query<{ id: string; display_name: string; address_line: string | null; current: boolean }>(
      `SELECT p.id, p.display_name, pr.address_line, (pl.departed_on IS NULL) AS current
       FROM parties p
       LEFT JOIN placement_members m ON m.party_id = p.id AND m.ended_on IS NULL
       LEFT JOIN placements pl ON pl.id = m.placement_id
       LEFT JOIN properties pr ON pr.id = pl.property_id
       WHERE p.organisation_role = 'occupier'
       ORDER BY p.display_name`,
    ),
  );
  return (
    <>
      <h1>Occupiers</h1>
      <RecordTable
        caption="Occupiers"
        columns={["Name", "Property", "Status"]}
        rows={people.rows.map((row) => [
          { href: `/admin/occupiers/${row.id}`, label: row.display_name },
          row.address_line ?? "—",
          row.current ? "Current" : "Former",
        ])}
      />
    </>
  );
}
