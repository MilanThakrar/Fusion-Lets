import { RecordTable } from "@/components/record-table";
import { visibleDocuments } from "@/lib/desk";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const rows = await visibleDocuments(actor, "/api/documents");
  return (
    <>
      <h1>Documents</h1>
      <p>Each row is limited to what this account is allowed to open. Council confirmations stay off landlord and billing views.</p>
      <RecordTable caption="Documents" columns={["Document", "Property", "Audience"]} rows={rows} />
    </>
  );
}
