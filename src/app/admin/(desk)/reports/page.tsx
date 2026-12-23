import { RecordTable } from "@/components/record-table";
import { Denied } from "@/components/states";
import { canReadReport } from "@/lib/authz";
import { formatPence } from "@/lib/money";
import { getDb } from "@/lib/db";
import { officeCounts, voidRows } from "@/lib/office";
import { currentActor } from "@/lib/session";
import { decemberSnapshot } from "@/lib/store";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  if (!canReadReport(actor).ok) return <Denied />;
  const snapshot = await decemberSnapshot(await getDb());
  const stock = await officeCounts(actor);
  const voids = await voidRows(actor);
  const voidCost = voids.reduce((sum, row) => sum + Number(row.cost_pence), 0);
  const voidDays = voids.reduce((sum, row) => sum + row.age, 0);
  return (
    <>
      <h1>Reporting</h1>
      <p>December 2026. Draft invoices are excluded from issued debt. Spread is forecast charges less owner payables, before repair costs.</p>
      <div className="cards">
        <div className="metric">
          <strong>{snapshot.occupancyPercent}%</strong>
          <p>Occupancy</p>
        </div>
        <div className="metric">
          <strong>{formatPence(snapshot.payablePence)}</strong>
          <p>Payables</p>
        </div>
        <div className="metric">
          <strong>{formatPence(snapshot.forecastPence)}</strong>
          <p>Forecast</p>
        </div>
        <div className="metric">
          <strong>{formatPence(snapshot.spreadPence)}</strong>
          <p>{snapshot.spreadPercent}% of forecast</p>
        </div>
        <div className="metric">
          <strong>{formatPence(snapshot.issuedDebtPence)}</strong>
          <p>Issued debt</p>
        </div>
        <div className="metric">
          <strong>{stock.void}</strong>
          <p>Homes in void</p>
        </div>
        <div className="metric">
          <strong>{voidDays}</strong>
          <p>Void days</p>
        </div>
        <div className="metric">
          <strong>{formatPence(voidCost)}</strong>
          <p>Void works cost</p>
        </div>
      </div>
      <RecordTable
        caption="Void profitability"
        columns={["Property", "Age", "Repair delay", "Cost", "Reason"]}
        rows={voids.map((row) => [row.address_line, String(row.age), String(row.repair_delay_days), formatPence(Number(row.cost_pence)), row.delay_reason ?? "—"])}
        empty="No open voids."
      />
    </>
  );
}
