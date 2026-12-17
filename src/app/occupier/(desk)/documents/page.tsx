import { RecordTable } from "@/components/record-table";
import { Empty } from "@/components/states";
import { visibleDocuments } from "@/lib/desk";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const rows = await visibleDocuments(actor, "/api/documents");
  return (
    <>
      <h1>My documents</h1>
      {rows.length ? <RecordTable caption="Documents" columns={["Document", "Property", "Audience"]} rows={rows} /> : <Empty title="No documents" message="Documents shared with you will appear here." />}
    </>
  );
}
