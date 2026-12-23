import { RecordTable } from "@/components/record-table";
import { captureFormAction } from "@/app/office-actions";
import { formatUkDate } from "@/lib/dates";
import { bookingFormMembers, bookingFormRows, canWriteOps } from "@/lib/office";
import { currentActor } from "@/lib/session";
import { getDb } from "@/lib/db";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const forms = await bookingFormRows(actor);
  const members = await Promise.all(forms.rows.map(async (form) => ({ form, people: await bookingFormMembers(actor, form.id) })));
  const homes = await getDb().then((db) =>
    db.query<{ id: string; address_line: string }>(`SELECT id, address_line FROM properties ORDER BY address_line`),
  );
  const councils = await getDb().then((db) => db.query<{ id: string; name: string }>(`SELECT id, name FROM councils ORDER BY name`));
  return (
    <>
      <h1>Booking forms</h1>
      <p>Ages are worked out from each date of birth. Missing mandatory fields stay flagged until the form is complete.</p>
      <RecordTable
        caption="Forms"
        columns={["Reference", "Property", "Council", "Status", "Received", "Missing"]}
        rows={forms.rows.map((row) => [
          row.reference,
          { href: `/admin/properties/${row.property_id}`, label: row.address_line },
          row.council ?? "—",
          row.status,
          row.received_on ? formatUkDate(row.received_on) : "—",
          row.missing_fields ?? "—",
        ])}
      />
      {members.map(({ form, people }) => (
        <div className="card" key={form.id}>
          <h2>{form.reference} household</h2>
          <ul>
            {people.map((person) => (
              <li key={person.display_name}>
                {person.display_name}, {person.relationship}, age {person.age}
              </li>
            ))}
          </ul>
        </div>
      ))}
      {canWriteOps(actor) ? (
        <form action={captureFormAction} className="card">
          <h2>Capture a returned form</h2>
          <div className="fields">
            <label htmlFor="propertyId">
              Property
              <select id="propertyId" name="propertyId">
                {homes.rows.map((home) => (
                  <option key={home.id} value={home.id}>{home.address_line}</option>
                ))}
              </select>
            </label>
            <label htmlFor="councilId">
              Council
              <select id="councilId" name="councilId">
                {councils.rows.map((council) => (
                  <option key={council.id} value={council.id}>{council.name}</option>
                ))}
              </select>
            </label>
            <label htmlFor="leadName">Lead occupant<input id="leadName" name="leadName" required /></label>
            <label htmlFor="leadDob">Lead date of birth<input id="leadDob" name="leadDob" type="date" required /></label>
            <label htmlFor="memberName">Other occupant<input id="memberName" name="memberName" /></label>
            <label htmlFor="memberDob">Other date of birth<input id="memberDob" name="memberDob" type="date" /></label>
          </div>
          <button className="btn dark" type="submit">Save form</button>
        </form>
      ) : null}
    </>
  );
}
