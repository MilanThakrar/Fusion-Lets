import { RecordTable } from "@/components/record-table";
import { agreementRows, visibleIds } from "@/lib/desk";
import { diffDays, formatUkDate } from "@/lib/dates";
import { formatPence } from "@/lib/money";
import { rentReviewRows } from "@/lib/office";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const allowed = await visibleIds(actor);
  const today = "2026-12-17";
  const reviews = await rentReviewRows(actor);
  const rows = (await agreementRows()).filter((row) => {
    if (!allowed.has(row.property_id)) return false;
    const days = diffDays(today, String(row.finish_on).slice(0, 10));
    return days >= 0 && days <= 90;
  });
  return (
    <>
      <h1>Renewals</h1>
      <p>Agreements finishing within 90 days of 17 December 2026. A reminder is raised 30 days before the contract expires.</p>
      <RecordTable
        caption="Coming to an end"
        columns={["Property", "Landlord", "Finish", "Days"]}
        rows={rows.map((row) => [
          { href: `/admin/agreements/${row.id}`, label: row.address_line },
          row.landlord,
          formatUkDate(row.finish_on),
          String(diffDays(today, String(row.finish_on).slice(0, 10))),
        ])}
      />
      <RecordTable
        caption="Rent reviews"
        columns={["Property", "Due", "Status", "Proposed rent"]}
        rows={reviews.rows.map((row) => [
          { href: `/admin/agreements/${row.agreement_id}`, label: row.address_line },
          formatUkDate(row.due_on),
          row.status.replace("_", " "),
          row.proposed_pence == null ? "—" : formatPence(Number(row.proposed_pence)),
        ])}
        empty="No rent reviews are due."
      />
    </>
  );
}
