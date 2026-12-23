import { RecordTable } from "@/components/record-table";
import { formatUkDate } from "@/lib/dates";
import { formatPence } from "@/lib/money";
import { workOrderRows } from "@/lib/office";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const rows = await workOrderRows(actor);
  return (
    <>
      <h1>Work orders</h1>
      <p>Costs at or below £500 can be approved by the property manager. Above £500 needs finance. SLA dates stay on the repair.</p>
      <RecordTable
        caption="Work orders"
        columns={["Repair", "Issue", "Property", "Status", "Visit", "SLA", "Cost"]}
        rows={rows.rows.map((row) => [
          row.repair,
          row.title,
          row.address_line,
          row.status,
          row.visit_on ? formatUkDate(row.visit_on) : "—",
          row.sla_due_on ? formatUkDate(row.sla_due_on) : "—",
          row.cost_pence == null ? "—" : formatPence(Number(row.cost_pence)),
        ])}
      />
    </>
  );
}
