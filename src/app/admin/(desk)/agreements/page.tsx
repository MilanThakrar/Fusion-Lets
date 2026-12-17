import { RecordTable } from "@/components/record-table";
import { agreementRows, visibleIds } from "@/lib/desk";
import { formatUkDate } from "@/lib/dates";
import { formatPence } from "@/lib/money";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const allowed = await visibleIds(actor);
  const rows = (await agreementRows()).filter((row) => allowed.has(row.property_id));
  return (
    <>
      <h1>Agreements</h1>
      <RecordTable
        caption="Landlord agreements"
        columns={["Property", "Landlord", "Start", "Finish", "Term", "Rent"]}
        rows={rows.map((row) => [
          { href: `/admin/agreements/${row.id}`, label: row.address_line },
          { href: `/admin/landlords/${row.landlord_id}`, label: row.landlord },
          formatUkDate(row.starts_on),
          formatUkDate(row.finish_on),
          `${row.term_months} months`,
          formatPence(row.monthly_rent_pence),
        ])}
      />
    </>
  );
}
