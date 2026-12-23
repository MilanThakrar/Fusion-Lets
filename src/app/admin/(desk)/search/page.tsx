import { RecordTable } from "@/components/record-table";
import { searchOffice } from "@/lib/office";
import { currentActor } from "@/lib/session";

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const actor = await currentActor();
  if (!actor) return null;
  const params = await searchParams;
  const term = (params.q ?? "").trim();
  const rows = term ? await searchOffice(actor, term) : { rows: [] };
  return (
    <>
      <h1>Search</h1>
      <p>Find a property by reference, address or postcode, or a contact or council by name.</p>
      <form className="filters" method="get">
        <label htmlFor="q">
          Search
          <input id="q" name="q" type="search" defaultValue={term} />
        </label>
        <button className="btn dark" type="submit">Search</button>
      </form>
      <RecordTable
        caption="Matches"
        columns={["Kind", "Record", "Detail"]}
        rows={rows.rows.map((row) => [
          row.kind,
          row.kind === "property" ? { href: `/admin/properties/${row.id}`, label: row.label } : row.label,
          row.detail,
        ])}
        empty={term ? "No matching records." : "Enter a search."}
      />
    </>
  );
}
