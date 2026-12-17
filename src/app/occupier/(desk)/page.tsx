import { getDb } from "@/lib/db";
import { formatUkDate } from "@/lib/dates";
import { currentActor } from "@/lib/session";
import { withAccount } from "@/lib/store";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const db = await getDb();
  const home = await withAccount(db, actor.accountId, (tx) =>
    tx.query<{ address_line: string; postcode: string; borough: string; starts_on: string; departs_on: string }>(
      `SELECT pr.address_line, pr.postcode, pr.borough, b.starts_on::text, b.departs_on::text
       FROM placements pl
       JOIN placement_members m ON m.placement_id = pl.id
       JOIN properties pr ON pr.id = pl.property_id
       JOIN bookings b ON b.id = pl.booking_id
       WHERE m.party_id = $1 AND pl.departed_on IS NULL
       LIMIT 1`,
      [actor.partyId],
    ),
  );
  const stay = home.rows[0];
  return (
    <>
      <h1>My home</h1>
      {stay ? (
        <div className="card">
          <h2>{stay.address_line}</h2>
          <p>
            {stay.borough} · {stay.postcode}
          </p>
          <p>
            Stay {formatUkDate(stay.starts_on)} to {formatUkDate(stay.departs_on)}
          </p>
        </div>
      ) : (
        <p>No current home is linked to this account.</p>
      )}
      <div className="card">
        <h2>Urgent help</h2>
        <p>For urgent issues call property management on 01582 433 769. If there is immediate danger to life, call 999.</p>
      </div>
    </>
  );
}
