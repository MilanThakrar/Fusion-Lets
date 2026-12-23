import { RecordTable } from "@/components/record-table";
import { formatUkDate } from "@/lib/dates";
import { keyRows } from "@/lib/office";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const rows = await keyRows(actor);
  return (
    <>
      <h1>Keys</h1>
      <RecordTable
        caption="Key holdings"
        columns={["Property", "Set", "Status", "Location", "Holder", "Updated"]}
        rows={rows.rows.map((row) => [
          { href: `/admin/properties/${row.property_id}`, label: row.address_line },
          row.label,
          row.status.replace("_", " "),
          row.location,
          row.holder,
          formatUkDate(row.updated_on),
        ])}
      />
    </>
  );
}
