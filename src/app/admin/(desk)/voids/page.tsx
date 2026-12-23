import { RecordTable } from "@/components/record-table";
import { signOffVoidAction } from "@/app/office-actions";
import { formatUkDate } from "@/lib/dates";
import { formatPence } from "@/lib/money";
import { canWriteOps, voidRows } from "@/lib/office";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const rows = await voidRows(actor);
  return (
    <>
      <h1>Void management</h1>
      <p>Age is counted in calendar days from actual departure. Alerts fire at 7, 14 and 21 days. Release stays blocked until open tasks close and a manager signs off.</p>
      <RecordTable
        caption="Open voids"
        columns={["Property", "Status", "Departed", "Age", "Alert", "Target", "Delay", "Cost", "Open tasks"]}
        rows={rows.map((row) => [
          { href: `/admin/properties/${row.property_id}`, label: row.address_line },
          row.status,
          row.departed_on ? formatUkDate(row.departed_on) : "—",
          String(row.age),
          row.alert,
          row.target_ready_on ? formatUkDate(row.target_ready_on) : "—",
          row.delay_reason ?? "—",
          formatPence(Number(row.cost_pence)),
          row.open_tasks,
        ])}
      />
      {canWriteOps(actor)
        ? rows.map((row) => (
            <form action={signOffVoidAction} className="card" key={row.id}>
              <input type="hidden" name="voidId" value={row.id} />
              <p>{row.address_line}: {row.manager_signed_off ? "Signed off" : "Awaiting manager sign-off"}</p>
              <button className="btn dark" type="submit">Sign off readiness</button>
            </form>
          ))
        : null}
    </>
  );
}
