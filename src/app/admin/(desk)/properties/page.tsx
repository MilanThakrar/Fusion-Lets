import { RecordTable } from "@/components/record-table";
import { getDb } from "@/lib/db";
import { currentActor } from "@/lib/session";
import { propertiesFor } from "@/lib/store";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const homes = await propertiesFor(await getDb(), actor.accountId);
  return (
    <>
      <h1>Properties</h1>
      <RecordTable
        caption="Portfolio"
        columns={["Address", "Reference", "Area", "Postcode"]}
        rows={homes.rows.map((home) => [
          { href: `/admin/properties/${home.id}`, label: home.address_line },
          home.reference,
          home.borough,
          home.postcode,
        ])}
      />
    </>
  );
}
