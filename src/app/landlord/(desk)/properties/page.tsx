import { RecordTable } from "@/components/record-table";
import { landlordSummary } from "@/lib/desk";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const summary = await landlordSummary(actor);
  return (
    <>
      <h1>My properties</h1>
      <RecordTable
        caption="Managed homes"
        columns={["Address", "Reference", "Area"]}
        rows={summary.homes.map((home) => [
          { href: `/landlord/properties/${home.id}`, label: home.address_line },
          home.reference,
          home.borough,
        ])}
      />
    </>
  );
}
