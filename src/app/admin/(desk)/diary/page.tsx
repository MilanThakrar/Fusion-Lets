import { RecordTable } from "@/components/record-table";
import { formatUkDate } from "@/lib/dates";
import { diaryRows } from "@/lib/office";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const rows = await diaryRows(actor);
  return (
    <>
      <h1>Diary</h1>
      <p>Inspections, void reviews and renewal reminders for the office.</p>
      <RecordTable
        caption="Diary"
        columns={["Date", "Kind", "Item", "Property"]}
        rows={rows.rows.map((row) => [formatUkDate(row.starts_on), row.kind, row.title, row.address_line ?? "—"])}
      />
    </>
  );
}
