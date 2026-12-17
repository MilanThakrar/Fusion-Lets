import Link from "next/link";
import { RecordTable } from "@/components/record-table";
import { Denied } from "@/components/states";
import { canReadReport } from "@/lib/authz";
import { getDb } from "@/lib/db";
import { formatPence } from "@/lib/money";
import { currentActor } from "@/lib/session";
import { decemberSnapshot } from "@/lib/store";

export default async function Page() {
  const actor = await currentActor();
  if (!actor) return null;
  if (!canReadReport(actor).ok) return <Denied />;
  const db = await getDb();
  const snapshot = await decemberSnapshot(db);
  const rows = await db.query<{
    reference: string;
    address_line: string;
    payable: number;
    nightly: number | null;
    forecast: number;
    invoice_status: string | null;
  }>(
    `SELECT pr.reference, pr.address_line,
            COALESCE((SELECT amount_pence FROM payables p WHERE p.property_id = pr.id AND p.period_start = '2026-12-01'), 0) AS payable,
            (SELECT nightly_rate_pence FROM bookings b WHERE b.property_id = pr.id AND b.archived_at IS NULL ORDER BY b.departs_on DESC LIMIT 1) AS nightly,
            COALESCE((SELECT SUM(amount_pence) FROM invoices i WHERE i.property_id = pr.id AND i.period_start = '2026-12-01'), 0) AS forecast,
            (SELECT status FROM invoices i WHERE i.property_id = pr.id AND i.period_start = '2026-12-01' ORDER BY created_at LIMIT 1) AS invoice_status
     FROM properties pr
     ORDER BY pr.reference`,
  );
  return (
    <>
      <h1>December 2026 billing</h1>
      <p>Draft council invoices are not issued debt. Bank transfers are disabled.</p>
      <div className="cards">
        <div className="card">
          <strong>{snapshot.occupancyPercent}%</strong>
          <p>
            Occupancy, {snapshot.occupied} of {snapshot.leased}
          </p>
        </div>
        <div className="card">
          <strong>{formatPence(snapshot.payablePence)}</strong>
          <p>Owner payables</p>
        </div>
        <div className="card">
          <strong>{formatPence(snapshot.forecastPence)}</strong>
          <p>Council forecast</p>
        </div>
        <div className="card">
          <strong>{formatPence(snapshot.spreadPence)}</strong>
          <p>{snapshot.spreadPercent}% of forecast</p>
        </div>
        <div className="card">
          <strong>{formatPence(snapshot.amiraPence)}</strong>
          <p>Amira Shah December rent</p>
        </div>
        <div className="card">
          <strong>{formatPence(snapshot.issuedDebtPence)}</strong>
          <p>Issued debt</p>
        </div>
      </div>
      <RecordTable
        caption="December lines"
        columns={["Property", "Payable", "Nightly", "Forecast", "Difference", "Invoice"]}
        rows={rows.rows.map((row) => {
          const payable = Number(row.payable);
          const forecast = Number(row.forecast);
          return [
            `${row.reference} ${row.address_line}`,
            formatPence(payable),
            row.nightly == null ? "Vacant" : formatPence(Number(row.nightly)),
            formatPence(forecast),
            formatPence(forecast - payable),
            row.invoice_status ?? "none",
          ];
        })}
      />
      <p>
        <Link className="btn dark" href="/admin/billing/reconciliation">
          Reconciliation
        </Link>
      </p>
    </>
  );
}
