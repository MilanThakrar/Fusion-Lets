import Link from "next/link";
import { RecordTable } from "@/components/record-table";
import { landlordSummary, visibleRepairs } from "@/lib/desk";
import { formatPence } from "@/lib/money";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const summary = await landlordSummary(actor);
  const repairs = await visibleRepairs(actor, "/landlord/repairs");
  return (
    <>
      <h1>Welcome back</h1>
      <p>You have {summary.count} properties under management with Fusion Lets.</p>
      <div className="cards">
        <div className="card">
          <strong>{formatPence(summary.december)}</strong>
          <p>December rent</p>
        </div>
        <div className="card">
          <strong>{summary.count}</strong>
          <p>Properties</p>
        </div>
        <div className="card">
          <strong>{repairs.filter((row) => row[2] === "open").length}</strong>
          <p>Open repairs</p>
        </div>
      </div>
      <RecordTable
        caption="Your properties"
        columns={["Property", "Area", "Status"]}
        rows={summary.homes.map((home) => [
          { href: `/landlord/properties/${home.id}`, label: home.address_line },
          home.borough,
          "Managed",
        ])}
      />
      <p>
        <Link className="btn dark" href="/landlord/statements">
          View statements
        </Link>
      </p>
    </>
  );
}
