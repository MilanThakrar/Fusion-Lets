import { notFound } from "next/navigation";
import { Denied } from "@/components/states";
import { formatUkDate, propertyRecord } from "@/lib/desk";
import { formatPence } from "@/lib/money";
import { currentActor } from "@/lib/session";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const actor = await currentActor();
  const { id } = await params;
  if (!actor) return null;
  const record = await propertyRecord(actor, id);
  if (!record) return <Denied />;
  if (!record.property) notFound();
  return (
    <>
      <p className="eyebrow">{record.property.reference}</p>
      <h1>{record.property.address_line}</h1>
      <p>
        {record.property.borough} · {record.property.postcode}
      </p>
      {record.agreement ? (
        <div className="card">
          <h2>Agreement</h2>
          <p>
            {formatUkDate(record.agreement.starts_on)} to {formatUkDate(record.agreement.finish_on)} · {formatPence(record.agreement.monthly_rent_pence)} a month
          </p>
        </div>
      ) : null}
      <p>Council booking details are not shown on the landlord portal.</p>
    </>
  );
}
