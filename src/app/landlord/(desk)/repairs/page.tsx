import { RecordTable } from "@/components/record-table";
import { Empty } from "@/components/states";
import { visibleRepairs } from "@/lib/desk";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const rows = await visibleRepairs(actor, "/landlord/repairs");
  return (
    <>
      <h1>Repairs</h1>
      {rows.length ? (
        <RecordTable caption="Repairs" columns={["Reference", "Issue", "Status", "Property"]} rows={rows} />
      ) : (
        <Empty title="No repairs" message="Open repairs on your properties will appear here." />
      )}
    </>
  );
}
