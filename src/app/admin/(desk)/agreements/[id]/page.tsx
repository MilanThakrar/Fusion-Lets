import { notFound } from "next/navigation";
import { Denied } from "@/components/states";
import { visibleIds } from "@/lib/desk";
import { getDb } from "@/lib/db";
import { formatUkDate } from "@/lib/dates";
import { formatPence } from "@/lib/money";
import { currentActor } from "@/lib/session";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const actor = await currentActor();
  const { id } = await params;
  if (!actor) return null;
  const allowed = await visibleIds(actor);
  const rows = await getDb().then((db) =>
    db.query<{
      reference: string;
      address_line: string;
      property_id: string;
      landlord: string;
      starts_on: string;
      finish_on: string;
      term_months: number;
      monthly_rent_pence: number;
      notice_days: number;
    }>(
      `SELECT a.reference, pr.address_line, pr.id AS property_id, p.display_name AS landlord,
              a.starts_on::text, a.finish_on::text, a.term_months, a.monthly_rent_pence, a.notice_days
       FROM landlord_agreements a
       JOIN properties pr ON pr.id = a.property_id
       JOIN agreement_parties ap ON ap.agreement_id = a.id
       JOIN parties p ON p.id = ap.party_id
       WHERE a.id = $1`,
      [id],
    ),
  );
  const agreement = rows.rows[0];
  if (!agreement) notFound();
  if (!allowed.has(agreement.property_id)) return <Denied />;
  return (
    <>
      <p className="eyebrow">{agreement.reference}</p>
      <h1>{agreement.address_line}</h1>
      <p>Landlord: {agreement.landlord}</p>
      <p>
        {formatUkDate(agreement.starts_on)} to {formatUkDate(agreement.finish_on)} · {agreement.term_months} months
      </p>
      <p>
        {formatPence(agreement.monthly_rent_pence)} a month · {agreement.notice_days} days notice
      </p>
      <p>
        <a href={`/admin/properties/${agreement.property_id}`}>Open the property record</a>
      </p>
    </>
  );
}
