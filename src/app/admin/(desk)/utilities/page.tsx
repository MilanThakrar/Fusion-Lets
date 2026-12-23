import { RecordTable } from "@/components/record-table";
import { meterAction } from "@/app/office-actions";
import { canWriteOps, utilityRows } from "@/lib/office";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const rows = await utilityRows(actor);
  return (
    <>
      <h1>Utilities and council tax</h1>
      <p>Bills-included homes stay on the Fusion supplier. Other homes move to the occupier after check-in. Paid status is read only. Notifications stay in the staging inbox.</p>
      <RecordTable
        caption="Accounts"
        columns={["Property", "Supply", "Provider", "Responsible", "Account", "Last reading", "Paid note"]}
        rows={rows.rows.map((row) => [
          { href: `/admin/properties/${row.property_id}`, label: row.address_line },
          row.kind,
          row.provider,
          row.responsible,
          row.account_reference ?? "—",
          row.reading ?? "—",
          row.bills_paid_note ?? "—",
        ])}
      />
      {canWriteOps(actor) ? (
        <form action={meterAction} className="card">
          <h2>Record a meter reading</h2>
          <div className="fields">
            <label htmlFor="propertyId">
              Property
              <select id="propertyId" name="propertyId">
                {[...new Map(rows.rows.map((row) => [row.property_id, row.address_line])).entries()].map(([id, label]) => (
                  <option key={id} value={id}>{label}</option>
                ))}
              </select>
            </label>
            <label htmlFor="kind">
              Supply
              <select id="kind" name="kind">
                <option>gas</option>
                <option>electricity</option>
                <option>water</option>
              </select>
            </label>
            <label htmlFor="value">Reading<input id="value" name="value" required /></label>
          </div>
          <button className="btn dark" type="submit">Save reading</button>
        </form>
      ) : null}
    </>
  );
}
