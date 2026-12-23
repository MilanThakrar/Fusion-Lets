import { RecordTable } from "@/components/record-table";
import { partyDirectory, visibleIds } from "@/lib/desk";
import { getDb } from "@/lib/db";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const allowed = await visibleIds(actor);
  const homes = await getDb().then((db) =>
    db.query<{ party_id: string; property_id: string }>(
      `SELECT party_id, property_id FROM property_parties WHERE ended_on IS NULL AND role = 'primary_landlord'`,
    ),
  );
  const counts = new Map<string, number>();
  for (const row of homes.rows) {
    if (!allowed.has(row.property_id)) continue;
    counts.set(row.party_id, (counts.get(row.party_id) ?? 0) + 1);
  }
  const people = await partyDirectory();
  const landlords = people.rows.filter((row) => row.organisation_role === "landlord" && counts.has(row.id));
  return (
    <>
      <h1>Landlords</h1>
      <RecordTable
        caption="Landlords"
        columns={["Name", "Email", "Properties", "Grade"]}
        rows={await Promise.all(
          landlords.map(async (row) => {
            const grade = await getDb().then((db) =>
              db.query<{ grade: string }>(
                `SELECT grade FROM landlord_grades WHERE party_id = $1 ORDER BY graded_on DESC LIMIT 1`,
                [row.id],
              ),
            );
            return [
              { href: `/admin/landlords/${row.id}`, label: row.display_name },
              row.email ?? "—",
              String(counts.get(row.id) ?? 0),
              grade.rows[0]?.grade ?? "—",
            ];
          }),
        )}
      />
    </>
  );
}
