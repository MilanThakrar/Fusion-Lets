import { Denied } from "@/components/states";
import { getDb } from "@/lib/db";
import { currentActor } from "@/lib/session";
import { withAccount } from "@/lib/store";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const actor = await currentActor();
  const { id } = await params;
  if (!actor) return null;
  const repair = await withAccount(await getDb(), actor.accountId, (tx) =>
    tx.query<{ reference: string; title: string; status: string; address_line: string }>(
      `SELECT r.reference, r.title, r.status, p.address_line
       FROM repairs r JOIN properties p ON p.id = r.property_id
       WHERE r.id = $1`,
      [id],
    ),
  );
  if (!repair.rows[0]) return <Denied />;
  return (
    <>
      <p className="eyebrow">{repair.rows[0].reference}</p>
      <h1>{repair.rows[0].title}</h1>
      <p>
        {repair.rows[0].address_line} · {repair.rows[0].status}
      </p>
      <p>Household notes and occupier details are not shown on the landlord portal.</p>
    </>
  );
}
