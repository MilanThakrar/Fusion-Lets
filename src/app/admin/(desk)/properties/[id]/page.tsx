import { communicationAction, makeAvailableAction, moveInAction } from "@/app/office-actions";
import { Denied } from "@/components/states";
import { propertyRecord } from "@/lib/desk";
import { exposureNights, formatUkDate } from "@/lib/dates";
import { formatPence } from "@/lib/money";
import { boroughFromPostcode, canWriteOps, profileFor } from "@/lib/office";
import { currentActor } from "@/lib/session";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const actor = await currentActor();
  const { id } = await params;
  if (!actor) return null;
  const record = await propertyRecord(actor, id);
  if (!record) return <Denied />;
  const nights =
    record.booking && record.agreement
      ? exposureNights(String(record.booking.departs_on), String(record.agreement.finish_on))
      : 0;
  const profile = await profileFor(actor, id);
  return (
    <>
      <p className="eyebrow">{record.property.reference}</p>
      <h1>{record.property.address_line}</h1>
      <p>
        {record.property.borough} · {record.property.postcode}
        {profile ? ` · ${profile.status}` : ""}
      </p>
      {profile ? (
        <div className="card">
          <h2>Office record</h2>
          <p>Borough from postcode: {boroughFromPostcode(record.property.postcode)}</p>
          <p>Features: {profile.features || "—"}</p>
          <p>Suitability: {profile.suitability || "—"}</p>
          <p>Key safe: {profile.key_safe ?? "—"}</p>
          <p>{profile.bills_included ? "Bills included" : "Occupier sets up utilities"}{profile.ground_floor ? " · Ground floor" : ""}</p>
        </div>
      ) : null}
      <div className="pair">
        <div className="card">
          <h2>Landlord agreement</h2>
          {record.agreement ? (
            <>
              <p>{record.agreement.reference}</p>
              <p>Landlord: {record.agreement.landlord}</p>
              <p>
                {formatUkDate(record.agreement.starts_on)} to {formatUkDate(record.agreement.finish_on)}
              </p>
              <p>
                {record.agreement.term_months} months · {formatPence(record.agreement.monthly_rent_pence)} a month · {record.agreement.notice_days} days notice
              </p>
            </>
          ) : (
            <p>No current agreement.</p>
          )}
        </div>
        <div className="card">
          <h2>Council booking</h2>
          {record.booking ? (
            <>
              <p>{record.booking.reference}</p>
              <p>{record.booking.council_name}</p>
              <p>
                {formatUkDate(record.booking.starts_on)} to {formatUkDate(record.booking.departs_on)}
              </p>
              <p>{formatPence(record.booking.nightly_rate_pence)} a night</p>
              {nights > 0 ? <p>{nights} nights between departure and the last lease day.</p> : null}
            </>
          ) : (
            <p>No current booking. This home can still have a landlord payable while it is vacant.</p>
          )}
        </div>
      </div>
      {canWriteOps(actor) ? (
        <div className="pair">
          <form action={makeAvailableAction} className="card">
            <input type="hidden" name="propertyId" value={id} />
            <button className="btn dark" type="submit">Make live on availability list</button>
          </form>
          <form action={moveInAction} className="card">
            <input type="hidden" name="propertyId" value={id} />
            <button className="btn" type="submit">Confirm move-in</button>
          </form>
          <form action={communicationAction} className="card">
            <input type="hidden" name="propertyId" value={id} />
            <label htmlFor="body">Log a communication<textarea id="body" name="body" required /></label>
            <button className="btn" type="submit">Save note</button>
          </form>
        </div>
      ) : null}
    </>
  );
}
