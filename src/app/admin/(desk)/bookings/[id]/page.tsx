import { notFound } from "next/navigation";
import { Denied } from "@/components/states";
import { visibleIds } from "@/lib/desk";
import { getDb } from "@/lib/db";
import { exposureNights, formatUkDate } from "@/lib/dates";
import { formatPence } from "@/lib/money";
import { currentActor } from "@/lib/session";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const actor = await currentActor();
  const { id } = await params;
  if (!actor) return null;
  const allowed = await visibleIds(actor);
  const seePeople = actor.grants.some((grant) => !grant.revoked && (grant.role === "administrator" || grant.role === "property_manager"));
  const rows = await getDb().then((db) =>
    db.query<{
      reference: string;
      address_line: string;
      property_id: string;
      council_name: string;
      starts_on: string;
      departs_on: string;
      nightly_rate_pence: number;
      finish_on: string | null;
      occupier: string | null;
    }>(
      `SELECT b.reference, pr.address_line, pr.id AS property_id, b.council_name, b.starts_on::text, b.departs_on::text,
              b.nightly_rate_pence, a.finish_on::text, party.display_name AS occupier
       FROM bookings b
       JOIN properties pr ON pr.id = b.property_id
       LEFT JOIN landlord_agreements a ON a.property_id = pr.id AND a.archived_at IS NULL
       LEFT JOIN placements pl ON pl.booking_id = b.id AND pl.departed_on IS NULL
       LEFT JOIN placement_members m ON m.placement_id = pl.id AND m.ended_on IS NULL
       LEFT JOIN parties party ON party.id = m.party_id
       WHERE b.id = $1`,
      [id],
    ),
  );
  const booking = rows.rows[0];
  if (!booking) notFound();
  if (!allowed.has(booking.property_id)) return <Denied />;
  const nights = booking.finish_on ? exposureNights(String(booking.departs_on), String(booking.finish_on)) : 0;
  return (
    <>
      <p className="eyebrow">{booking.reference}</p>
      <h1>{booking.address_line}</h1>
      <p>{booking.council_name}</p>
      <p>
        {formatUkDate(booking.starts_on)} to {formatUkDate(booking.departs_on)} · {formatPence(booking.nightly_rate_pence)} a night
      </p>
      {nights > 0 ? <p>{nights} nights between departure and the last lease day.</p> : null}
      <p>{seePeople ? booking.occupier ?? "No current occupier" : "Occupier details are limited to property management."}</p>
    </>
  );
}
