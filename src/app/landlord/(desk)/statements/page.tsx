import { RecordTable } from "@/components/record-table";
import { statementRows } from "@/lib/desk";
import { formatPence } from "@/lib/money";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const statements = await statementRows(actor);
  return (
    <>
      <h1>Rent statements</h1>
      <div className="card">
        <strong>{formatPence(statements.total)}</strong>
        <p>December rent</p>
      </div>
      <RecordTable caption="Paid statements" columns={["Period", "Property", "Amount", "Status"]} rows={statements.rows} />
    </>
  );
}
