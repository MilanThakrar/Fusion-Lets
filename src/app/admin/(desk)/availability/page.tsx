import { RecordTable } from "@/components/record-table";
import { generateListAction, makeAvailableAction, reserveAction } from "@/app/office-actions";
import { formatPence } from "@/lib/money";
import { availabilityRows, canWriteOps } from "@/lib/office";
import { currentActor } from "@/lib/session";
import { getDb } from "@/lib/db";

export default async function Page({ searchParams }: { searchParams: Promise<{ borough?: string }> }) {
  const actor = await currentActor();
  if (!actor) return null;
  const params = await searchParams;
  const borough = params.borough ?? "";
  const rows = await availabilityRows(actor, borough || undefined);
  const councils = await getDb().then((db) => db.query<{ id: string; name: string }>(`SELECT id, name FROM councils ORDER BY name`));
  return (
    <>
      <h1>Council availability</h1>
      <p>Homes made live appear here. Reserved homes stay visible and are not offered as available.</p>
      <form className="filters" method="get">
        <label htmlFor="borough">
          Borough
          <select id="borough" name="borough" defaultValue={borough}>
            <option value="">All boroughs</option>
            <option>Harrow</option>
            <option>Hillingdon</option>
            <option>Brent</option>
            <option>Barnet</option>
          </select>
        </label>
        <button className="btn dark" type="submit">
          Filter
        </button>
      </form>
      {canWriteOps(actor) ? (
        <form action={generateListAction} className="card">
          <label htmlFor="list-borough">
            Generate list for
            <select id="list-borough" name="borough" defaultValue={borough || "Barnet"}>
              <option>Harrow</option>
              <option>Hillingdon</option>
              <option>Brent</option>
              <option>Barnet</option>
            </select>
          </label>
          <button className="btn" type="submit">
            Save list to staging inbox
          </button>
        </form>
      ) : null}
      <RecordTable
        caption="Available and reserved"
        columns={["Property", "Borough", "Status", "Beds", "Features", "Nightly"]}
        rows={rows.rows.map((row) => [
          { href: `/admin/properties/${row.id}`, label: row.address_line },
          row.borough,
          row.status,
          String(row.beds),
          row.features,
          row.nightly_rate_pence == null ? "—" : formatPence(Number(row.nightly_rate_pence)),
        ])}
      />
      {canWriteOps(actor)
        ? rows.rows.map((row) => (
            <div className="pair" key={row.id}>
              {row.status !== "available" ? (
                <form action={makeAvailableAction} className="card">
                  <input type="hidden" name="propertyId" value={row.id} />
                  <p>{row.address_line}</p>
                  <button className="btn dark" type="submit">
                    Make live
                  </button>
                </form>
              ) : (
                <form action={reserveAction} className="card">
                  <input type="hidden" name="propertyId" value={row.id} />
                  <p>Reserve {row.address_line}</p>
                  <label htmlFor={`council-${row.id}`}>
                    Council
                    <select id={`council-${row.id}`} name="councilId" defaultValue={councils.rows[0]?.id}>
                      {councils.rows.map((council) => (
                        <option key={council.id} value={council.id}>
                          {council.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button className="btn" type="submit">
                    Reserve
                  </button>
                </form>
              )}
            </div>
          ))
        : null}
    </>
  );
}
