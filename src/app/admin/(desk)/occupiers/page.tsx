import { RecordTable } from "@/components/record-table";
import { Denied } from "@/components/states";
import { getDb } from "@/lib/db";
import { currentActor } from "@/lib/session";
import { listOccupiers } from "@/lib/store";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const allowed = actor.grants.some((grant) => !grant.revoked && (grant.role === "administrator" || grant.role === "property_manager"));
  if (!allowed) return <Denied />;
  const people = await listOccupiers(await getDb(), actor.accountId);
  return (
    <>
      <h1>Occupiers</h1>
      <RecordTable
        caption="Occupiers"
        columns={["Name", "Property", "Status"]}
        rows={people.map((row) => [
          { href: `/admin/occupiers/${row.id}`, label: row.display_name },
          row.address_line ?? "—",
          row.current ? "Current" : "Former",
        ])}
      />
    </>
  );
}
