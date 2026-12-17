import { Denied } from "@/components/states";
import { canReadReport } from "@/lib/authz";
import { formatPence } from "@/lib/money";
import { getDb } from "@/lib/db";
import { currentActor } from "@/lib/session";
import { decemberSnapshot } from "@/lib/store";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  if (!canReadReport(actor).ok) return <Denied />;
  const snapshot = await decemberSnapshot(await getDb());
  return (
    <>
      <h1>Reporting</h1>
      <p>December 2026. Draft invoices are excluded from issued debt.</p>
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
      </div>
    </>
  );
}
