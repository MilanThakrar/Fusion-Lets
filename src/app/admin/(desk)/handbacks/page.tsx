import { RecordTable } from "@/components/record-table";
import { formatUkDate } from "@/lib/dates";
import { handbackRows } from "@/lib/office";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const rows = await handbackRows(actor);
  return (
    <>
      <h1>Handbacks</h1>
      <p>Closed homes keep their history. Open finance stays visible after the property leaves the availability list.</p>
      <RecordTable
        caption="Handback tracker"
        columns={["Property", "Status", "Agreed", "Open finance", "Notes"]}
        rows={rows.rows.map((row) => [
          { href: `/admin/properties/${row.property_id}`, label: row.address_line },
          row.status,
          row.agreed_on ? formatUkDate(row.agreed_on) : "—",
          row.open_finance ? "Yes" : "No",
          row.notes ?? "—",
        ])}
        empty="No handbacks are open."
      />
    </>
  );
}
