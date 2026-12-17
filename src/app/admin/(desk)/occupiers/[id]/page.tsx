import { Denied } from "@/components/states";
import { getDb } from "@/lib/db";
import { currentActor } from "@/lib/session";
import { accessRecord } from "@/lib/store";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const actor = await currentActor();
  const { id } = await params;
  if (!actor) return null;
  const db = await getDb();
  const decision = await accessRecord(db, actor.accountId, "occupier", id);
  if (!decision.ok) return <Denied />;
  const person = await db.query<{ display_name: string; address_line: string | null }>(
    `SELECT p.display_name, pr.address_line
     FROM parties p
     LEFT JOIN placement_members m ON m.party_id = p.id
     LEFT JOIN placements pl ON pl.id = m.placement_id
     LEFT JOIN properties pr ON pr.id = pl.property_id
     WHERE p.id = $1
     ORDER BY pl.departed_on NULLS FIRST
     LIMIT 1`,
    [id],
  );
  return (
    <>
      <h1>{person.rows[0]?.display_name}</h1>
      <p>{person.rows[0]?.address_line ?? "No property link."}</p>
      <p>Household notes stay with property management and are not copied into billing or owner views.</p>
    </>
  );
}
