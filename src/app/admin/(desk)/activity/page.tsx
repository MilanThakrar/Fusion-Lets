import { RecordTable } from "@/components/record-table";
import { formatUkStamp } from "@/lib/dates";
import { getDb } from "@/lib/db";

export default async function Page() {
  const rows = await getDb().then((db) =>
    db.query<{ at: string; action: string; object_type: string; summary: string }>(
      `SELECT at::text, action, object_type, summary FROM audit_events ORDER BY at DESC LIMIT 40`,
    ),
  );
  return (
    <>
      <h1>Activity</h1>
      {rows.rows.length ? (
        <RecordTable
          caption="Audit"
          columns={["When", "Action", "Object", "Summary"]}
          rows={rows.rows.map((row) => [formatUkStamp(row.at), row.action, row.object_type, row.summary])}
        />
      ) : (
        <p>No audit events have been written in this development database yet.</p>
      )}
    </>
  );
}
