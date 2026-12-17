import { RecordTable } from "@/components/record-table";
import { getDb } from "@/lib/db";
import { formatUkDate } from "@/lib/dates";
import { visibleIds } from "@/lib/desk";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  const allowed = await visibleIds(actor);
  const rows = await getDb().then((db) =>
    db.query<{ property_id: string; kind: string; status: string; expires_on: string; address_line: string; review_status: string }>(
      `SELECT c.property_id, c.kind, c.status, c.expires_on::text, p.address_line, c.review_status
       FROM certificates c JOIN properties p ON p.id = c.property_id
       ORDER BY c.expires_on`,
    ),
  );
  const visible = rows.rows.filter((row) => allowed.has(row.property_id));
  return (
    <>
      <h1>Compliance</h1>
      <p>A replacement stays pending until it is accepted. Acceptance supersedes the previous certificate in the same save.</p>
      <RecordTable
        caption="Certificates"
        columns={["Property", "Kind", "Expires", "Status", "Review"]}
        rows={visible.map((row) => [row.address_line, row.kind, formatUkDate(row.expires_on), row.status, row.review_status])}
      />
    </>
  );
}
