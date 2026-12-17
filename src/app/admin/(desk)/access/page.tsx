import { RecordTable } from "@/components/record-table";
import { getDb } from "@/lib/db";

export default async function Page() {
  const rows = await getDb().then((db) =>
    db.query<{ display_name: string; email: string; role: string; status: string }>(
      `SELECT a.display_name, a.email, g.role, a.status
       FROM accounts a
       JOIN role_grants g ON g.account_id = a.id AND g.revoked_at IS NULL
       WHERE a.kind = 'staff'
       ORDER BY a.display_name, g.role`,
    ),
  );
  return (
    <>
      <h1>Staff access</h1>
      <p>Roles are assigned by an administrator against an existing relationship. An account cannot grant itself a staff role.</p>
      <RecordTable
        caption="Staff"
        columns={["Name", "Email", "Role", "Status"]}
        rows={rows.rows.map((row) => [row.display_name, row.email, row.role, row.status])}
      />
    </>
  );
}
