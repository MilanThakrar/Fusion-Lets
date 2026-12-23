import { RecordTable } from "@/components/record-table";
import { canReadReport } from "@/lib/authz";
import { portfolioSnapshot, scopedQueue } from "@/lib/desk";
import { formatUkDate } from "@/lib/dates";
import { formatPence } from "@/lib/money";
import { officeCounts } from "@/lib/office";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const queue = await scopedQueue(actor);
  const snapshot = await portfolioSnapshot(actor);
  const stock = await officeCounts(actor);
  return (
    <>
      <h1>Overview</h1>
      <p>Work for Thursday 17 December 2026.</p>
      <div className="cards">
        <div className="card">
          <strong>{stock.available}</strong>
          <p>Available</p>
        </div>
        <div className="card">
          <strong>{stock.reserved}</strong>
          <p>Reserved</p>
        </div>
        <div className="card">
          <strong>{stock.occupied}</strong>
          <p>Occupied</p>
        </div>
        <div className="card">
          <strong>{stock.void}</strong>
          <p>Void</p>
        </div>
        <div className="card">
          <strong>{queue.counts.urgent}</strong>
          <p>Urgent</p>
        </div>
        <div className="card">
          <strong>{queue.counts.due30}</strong>
          <p>Due in 30 days</p>
        </div>
      </div>
      {snapshot && canReadReport(actor).ok ? (
        <div className="cards">
          <div className="card">
            <strong>{snapshot.occupancyPercent}%</strong>
            <p>December occupancy</p>
          </div>
          <div className="card">
            <strong>{formatPence(snapshot.spreadPence)}</strong>
            <p>Spread, {snapshot.spreadPercent}% of forecast</p>
          </div>
          <div className="card">
            <strong>{formatPence(snapshot.issuedDebtPence)}</strong>
            <p>Issued debt</p>
          </div>
        </div>
      ) : null}
      <RecordTable
        caption="Work queue"
        columns={["Priority", "Item", "Property", "Due", "Owner"]}
        rows={queue.items.map((item) => [
          item.priority,
          item.title,
          item.property,
          formatUkDate(item.dueOn),
          item.owner,
        ])}
      />
    </>
  );
}
