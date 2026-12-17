import { notFound } from "next/navigation";
import { Denied, Empty } from "@/components/states";
import { getDb } from "@/lib/db";
import { currentActor } from "@/lib/session";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const actor = await currentActor();
  const { id } = await params;
  if (!actor) return null;
  const allowed = actor.grants.some((grant) => !grant.revoked && (grant.role === "administrator" || grant.role === "management"));
  if (!allowed) return <Denied />;
  const db = await getDb();
  const person = await db.query<{ display_name: string; email: string | null; properties: string }>(
    `SELECT p.display_name,
            (SELECT value FROM contact_methods c WHERE c.party_id = p.id AND c.method = 'email' LIMIT 1) AS email,
            count(pp.id)::text AS properties
     FROM parties p
     LEFT JOIN property_parties pp ON pp.party_id = p.id AND pp.ended_on IS NULL
     WHERE p.id = $1 AND p.organisation_role = 'prospect'
     GROUP BY p.id`,
    [id],
  );
  if (!person.rows[0]) notFound();
  return (
    <>
      <p className="eyebrow">Prospect</p>
      <h1>{person.rows[0].display_name}</h1>
      <p>{person.rows[0].email}</p>
      {person.rows[0].properties === "0" ? (
        <Empty title="No properties yet" message="This prospect has no managed homes. An enquiry can stay linked without creating a property." />
      ) : (
        <p>{person.rows[0].properties} properties.</p>
      )}
    </>
  );
}
