import { RecordTable } from "@/components/record-table";
import { formatUkStamp } from "@/lib/dates";
import { getDb } from "@/lib/db";

export default async function Page() {
  const rows = await getDb().then((db) =>
    db.query<{ created_at: string; recipient: string | null; subject: string; state: string }>(
      `SELECT created_at::text, recipient, subject, state FROM notification_outbox ORDER BY created_at DESC LIMIT 40`,
    ),
  );
  return (
    <>
      <h1>Staging inbox</h1>
      <p>Messages stay here. This environment does not send email or SMS.</p>
      <RecordTable
        caption="Outbox"
        columns={["When", "Recipient", "Subject", "State"]}
        rows={rows.rows.map((row) => [formatUkStamp(row.created_at), row.recipient ?? "—", row.subject, row.state])}
      />
    </>
  );
}
