import { RecordTable } from "@/components/record-table";
import { Empty } from "@/components/states";
import { visibleRepairs } from "@/lib/desk";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const rows = await visibleRepairs(actor, "/occupier/repairs");
  return (
    <>
      <h1>My requests</h1>
      {rows.length ? (
        <RecordTable caption="Repair requests" columns={["Reference", "Issue", "Status", "Property"]} rows={rows} />
      ) : (
        <Empty title="No requests yet" message="Repairs you report will appear here." />
      )}
    </>
  );
}
