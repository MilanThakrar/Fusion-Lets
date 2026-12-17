import { RecordTable } from "@/components/record-table";
import { visibleRepairs } from "@/lib/desk";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const rows = await visibleRepairs(actor, "/admin/repairs");
  return (
    <>
      <h1>Repairs</h1>
      <RecordTable caption="Repairs" columns={["Reference", "Issue", "Status", "Property"]} rows={rows} />
    </>
  );
}
