import { RecordTable } from "@/components/record-table";
import { moveOutAction } from "@/app/office-actions";
import { formatUkDate } from "@/lib/dates";
import { canWriteOps, noticeRows } from "@/lib/office";
import { currentActor } from "@/lib/session";
import { getDb } from "@/lib/db";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const notices = await noticeRows(actor);
  const occupied = await getDb().then((db) =>
    db.query<{ id: string; address_line: string }>(
      `SELECT p.id, p.address_line FROM properties p
       JOIN property_profiles pr ON pr.property_id = p.id
       WHERE pr.status IN ('let', 'let_utilities')
       ORDER BY p.address_line`,
    ),
  );
  return (
    <>
      <h1>Move-outs</h1>
      <p>A booking-end notice stays provisional until the council confirms it. Confirmed departure ends occupancy billing in staging and routes the home to void or handback.</p>
      <RecordTable
        caption="Notices"
        columns={["Property", "Kind", "Received", "Ends", "Council confirmed"]}
        rows={notices.rows.map((row) => [
          { href: `/admin/properties/${row.property_id}`, label: row.address_line },
          row.kind,
          formatUkDate(row.received_on),
          row.ends_on ? formatUkDate(row.ends_on) : "—",
          row.council_confirmed ? "Yes" : "No",
        ])}
      />
      {canWriteOps(actor)
        ? occupied.rows.map((home) => (
            <form action={moveOutAction} className="card" key={home.id}>
              <input type="hidden" name="propertyId" value={home.id} />
              <p>{home.address_line}</p>
              <label htmlFor={`route-${home.id}`}>
                Route
                <select id={`route-${home.id}`} name="route" defaultValue="void">
                  <option value="void">Retained: void works</option>
                  <option value="handback">Contract ending: handback</option>
                </select>
              </label>
              <button className="btn dark" type="submit">Confirm departure</button>
            </form>
          ))
        : null}
    </>
  );
}
