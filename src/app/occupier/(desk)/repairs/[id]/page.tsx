import { Denied } from "@/components/states";
import { getDb } from "@/lib/db";
import { formatUkStamp } from "@/lib/dates";
import { currentActor } from "@/lib/session";
import { visibleRepairEvents, withAccount } from "@/lib/store";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const actor = await currentActor();
  const { id } = await params;
  if (!actor) return null;
  const db = await getDb();
  const repair = await withAccount(db, actor.accountId, (tx) =>
    tx.query<{ reference: string; title: string; status: string }>(
      `SELECT reference, title, status FROM repairs WHERE id = $1`,
      [id],
    ),
  );
  if (!repair.rows[0]) return <Denied />;
  const events = await visibleRepairEvents(db, actor.accountId, id);
  return (
    <>
      <p className="eyebrow">{repair.rows[0].reference}</p>
      <h1>{repair.rows[0].title}</h1>
      <p>Status: {repair.rows[0].status}</p>
      <ul>
        {events.rows.map((event, index) => (
          <li key={index}>{event.body}</li>
        ))}
      </ul>
      <p className="muted">Updates shown here are the ones shared with the resident. {formatUkStamp(new Date())}</p>
    </>
  );
}
