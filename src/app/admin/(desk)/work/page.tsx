import { RecordTable } from "@/components/record-table";
import { scopedQueue } from "@/lib/desk";
import { formatUkDate } from "@/lib/dates";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const queue = await scopedQueue(actor);
  return (
    <>
      <h1>Work queue</h1>
      <p>Thursday 17 December 2026. Overdue items stay in Urgent and are not counted again as due soon.</p>
      <div className="cards">
        <div className="card">
          <strong>{queue.counts.urgent}</strong>
          <p>Urgent</p>
        </div>
        <div className="card">
          <strong>{queue.counts.due30}</strong>
          <p>Due in 30 days</p>
        </div>
        <div className="card">
          <strong>{queue.counts.due60}</strong>
          <p>Due in 31–60 days</p>
        </div>
        <div className="card">
          <strong>{queue.exposureNights} nights</strong>
          <p>Between departure and the last lease day at {queue.exposureProperty}</p>
        </div>
      </div>
      <RecordTable
        caption="Open work"
        columns={["Priority", "Item", "Property", "Due", "Owner", "Reason"]}
        rows={queue.items.map((item) => [
          item.priority,
          item.title,
          { href: `/admin/properties/${item.propertyId}`, label: item.property },
          formatUkDate(item.dueOn),
          item.owner,
          item.reason,
        ])}
      />
    </>
  );
}
