import Link from "next/link";
import { RecordTable } from "@/components/record-table";
import { Denied } from "@/components/states";
import { canExport, canReadReport } from "@/lib/authz";
import { getDb } from "@/lib/db";
import { formatPence } from "@/lib/money";
import { currentActor } from "@/lib/session";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  if (!canReadReport(actor).ok) return <Denied />;
  const db = await getDb();
  const invoices = await db.query<{ reference: string; address_line: string; amount_pence: number; status: string }>(
    `SELECT COALESCE(i.source_key, i.id::text) AS reference, pr.address_line, i.amount_pence, i.status
     FROM invoices i JOIN properties pr ON pr.id = i.property_id
     WHERE i.period_start = '2026-12-01'
     ORDER BY pr.reference`,
  );
  const payments = await db.query<{ reference: string; amount_pence: number }>(
    `SELECT reference, amount_pence FROM payments ORDER BY paid_on DESC LIMIT 20`,
  );
  return (
    <>
      <h1>Reconciliation</h1>
      <p>Bank transfers are disabled. Nothing here moves money.</p>
      <button className="btn" type="button" disabled>
        Bank transfer
      </button>
      {canExport(actor).ok ? (
        <p>
          <Link href="/api/billing/export">Download December CSV</Link>
        </p>
      ) : (
        <p>CSV export needs a billing, management or administrator assignment.</p>
      )}
      <RecordTable
        caption="Council invoices"
        columns={["Reference", "Property", "Amount", "Status"]}
        rows={invoices.rows.map((row) => [row.reference, row.address_line, formatPence(Number(row.amount_pence)), row.status])}
      />
      <RecordTable
        caption="Owner payments"
        columns={["Reference", "Amount", "Status"]}
        rows={payments.rows.map((row) => [row.reference, formatPence(Number(row.amount_pence)), "Recorded"])}
      />
    </>
  );
}
