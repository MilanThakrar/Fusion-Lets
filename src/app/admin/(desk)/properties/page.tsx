import { RecordTable } from "@/components/record-table";
import { getDb } from "@/lib/db";
import { currentActor } from "@/lib/session";
import { propertiesFor } from "@/lib/store";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const homes = await propertiesFor(await getDb(), actor.accountId);
  const profiles = await getDb().then((db) =>
    db.query<{ property_id: string; status: string }>(`SELECT property_id, status FROM property_profiles`),
  );
  const status = new Map(profiles.rows.map((row) => [row.property_id, row.status]));
  return (
    <>
      <h1>Properties</h1>
      <RecordTable
        caption="Portfolio"
        columns={["Address", "Reference", "Area", "Postcode", "Status"]}
        rows={homes.rows.map((home) => [
          { href: `/admin/properties/${home.id}`, label: home.address_line },
          home.reference,
          home.borough,
          home.postcode,
          status.get(home.id) ?? "—",
        ])}
      />
    </>
  );
}
