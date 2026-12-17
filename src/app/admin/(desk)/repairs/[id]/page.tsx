import { closeRepairForm } from "@/app/actions";
import { Denied } from "@/components/states";
import { getDb } from "@/lib/db";
import { currentActor } from "@/lib/session";
import { visibleRepairEvents, withAccount } from "@/lib/store";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const actor = await currentActor();
  const { id } = await params;
  if (!actor) return null;
  const db = await getDb();
  const repair = await withAccount(db, actor.accountId, (tx) =>
    tx.query<{ reference: string; title: string; status: string; property_id: string }>(
      `SELECT reference, title, status, property_id FROM repairs WHERE id = $1`,
      [id],
    ),
  );
  if (!repair.rows[0]) return <Denied />;
  const events = await visibleRepairEvents(db, actor.accountId, id);
  const canClose = actor.grants.some(
    (grant) =>
      !grant.revoked &&
      (grant.role === "administrator" || (grant.role === "property_manager" && grant.scopeId === repair.rows[0].property_id)),
  );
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
      {canClose && repair.rows[0].status !== "closed" ? (
        <form action={closeRepairForm}>
          <input type="hidden" name="repairId" value={id} />
          <label htmlFor="note">
            Closing note for the resident
            <textarea id="note" name="note" required defaultValue="The repair is complete." />
          </label>
          <button className="btn dark" type="submit">
            Close repair
          </button>
        </form>
      ) : null}
    </>
  );
}
