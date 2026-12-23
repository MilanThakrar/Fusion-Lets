import { RecordTable } from "@/components/record-table";
import { formatUkDate } from "@/lib/dates";
import { formatPence } from "@/lib/money";
import { rechargeRows, workOrderRows } from "@/lib/office";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const rows = await workOrderRows(actor);
  const recharges = await rechargeRows(actor);
  return (
    <>
      <h1>Work orders</h1>
      <p>Costs at or below £500 can be approved by the property manager. Above £500 needs finance. Responsibility stays Fusion Lets or the landlord.</p>
      <RecordTable
        caption="Work orders"
        columns={["Repair", "Issue", "Property", "Responsibility", "Priority", "Status", "Visit", "SLA", "Cost", "Approval"]}
        rows={rows.rows.map((row) => {
          const cost = row.cost_pence == null ? null : Number(row.cost_pence);
          const limit = Number(row.approval_limit_pence);
          return [
            row.repair,
            row.title,
            row.address_line,
            row.responsibility ?? "—",
            row.priority,
            row.status,
            row.visit_on ? formatUkDate(row.visit_on) : "—",
            row.sla_due_on ? formatUkDate(row.sla_due_on) : "—",
            cost == null ? "—" : formatPence(cost),
            cost == null ? "—" : cost > limit ? "Finance" : "Property manager",
          ];
        })}
      />
      <RecordTable
        caption="Landlord recharges"
        columns={["Property", "Repair", "Amount", "Reason", "Status", "Raised"]}
        rows={recharges.rows.map((row) => [
          { href: `/admin/properties/${row.property_id}`, label: row.address_line },
          row.repair ?? "—",
          formatPence(Number(row.amount_pence)),
          row.reason,
          row.status,
          formatUkDate(row.raised_on),
        ])}
        empty="No landlord recharges are open."
      />
    </>
  );
}
