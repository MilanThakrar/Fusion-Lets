import { RecordTable } from "@/components/record-table";
import { bookingRows, visibleIds } from "@/lib/desk";
import { formatUkDate } from "@/lib/dates";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const seePeople = actor.grants.some((grant) => !grant.revoked && (grant.role === "administrator" || grant.role === "property_manager"));
  const allowed = await visibleIds(actor);
  const rows = (await bookingRows()).filter((row) => allowed.has(row.property_id));
  return (
    <>
      <h1>Bookings</h1>
      <RecordTable
        caption="Council bookings"
        columns={["Reference", "Property", "Council", "Stay", seePeople ? "Occupier" : "Household"]}
        rows={rows.map((row) => [
          { href: `/admin/bookings/${row.id}`, label: row.reference },
          { href: `/admin/properties/${row.property_id}`, label: row.address_line },
          row.council_name,
          `${formatUkDate(row.starts_on)} to ${formatUkDate(row.departs_on)}`,
          seePeople && row.occupier && row.occupier_id ? { href: `/admin/occupiers/${row.occupier_id}`, label: row.occupier } : "Restricted",
        ])}
      />
    </>
  );
}
