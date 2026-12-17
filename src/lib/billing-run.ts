import { createHash, randomUUID } from "node:crypto";
import type { Db } from "./sql";
import { diffDays, monthBounds, nightsOverlapping } from "./dates";

type AgreementRow = {
  id: string;
  property_id: string;
  starts_on: string;
  finish_exclusive: string;
  monthly_rent_pence: number;
};

type BookingRow = {
  id: string;
  property_id: string;
  starts_on: string;
  departs_on: string;
};

type RateRow = {
  booking_id: string;
  starts_on: string;
  ends_on: string;
  nightly_rate_pence: number;
  rate_key: string;
};

function iso(value: string | Date): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

export async function runBillingMonth(db: Db, month: string): Promise<{ payables: number; invoices: number }> {
  const { start, endExclusive } = monthBounds(month);
  return db.transaction(async (tx) => {
    const agreements = await tx.query<AgreementRow>(
      `SELECT id, property_id, starts_on::text, finish_exclusive::text, monthly_rent_pence
       FROM landlord_agreements
       WHERE archived_at IS NULL AND starts_on < $2::date AND finish_exclusive > $1::date`,
      [start, endExclusive],
    );
    let payables = 0;
    for (const agreement of agreements.rows) {
      const covered = nightsOverlapping(iso(agreement.starts_on), iso(agreement.finish_exclusive), start, endExclusive);
      const length = diffDays(start, endExclusive);
      const amount = covered === length ? agreement.monthly_rent_pence : Math.round((agreement.monthly_rent_pence * covered) / length);
      const source = `payable:${agreement.property_id}:${month}`;
      const inserted = await tx.query(
        `INSERT INTO payables (id, agreement_id, property_id, period_start, period_end, amount_pence, status, due_on, source_key)
         VALUES ($1, $2, $3, $4::date, $5::date, $6, 'issued', $4::date, $7)
         ON CONFLICT (source_key) DO NOTHING
         RETURNING id`,
        [randomUUID(), agreement.id, agreement.property_id, start, endExclusive, amount, source],
      );
      if (inserted.rows.length) payables += 1;
    }

    const bookings = await tx.query<BookingRow>(
      `SELECT id, property_id, starts_on::text, departs_on::text
       FROM bookings
       WHERE archived_at IS NULL AND starts_on < $2::date AND departs_on > $1::date`,
      [start, endExclusive],
    );
    const rates = await tx.query<RateRow>(
      `SELECT booking_id, starts_on::text, ends_on::text, nightly_rate_pence, rate_key FROM booking_rates`,
    );
    let invoices = 0;
    for (const booking of bookings.rows) {
      const bookingRates = rates.rows.filter((rate) => rate.booking_id === booking.id);
      const slices = bookingRates.length
        ? bookingRates
        : [{ booking_id: booking.id, starts_on: booking.starts_on, ends_on: booking.departs_on, nightly_rate_pence: 0, rate_key: "none" }];
      const lines = slices
        .map((rate) => {
          const from = [iso(booking.starts_on), iso(rate.starts_on), start].sort().at(-1)!;
          const to = [iso(booking.departs_on), iso(rate.ends_on), endExclusive].sort()[0];
          const nights = to > from ? diffDays(from, to) : 0;
          return { from, to, nights, rate: rate.nightly_rate_pence, rateKey: rate.rate_key };
        })
        .filter((line) => line.nights > 0);
      if (!lines.length) continue;
      const amount = lines.reduce((sum, line) => sum + line.nights * line.rate, 0);
      const source = `invoice:${booking.property_id}:${month}`;
      const existing = await tx.query<{ id: string; status: string }>(
        `SELECT id, status FROM invoices WHERE source_key = $1`,
        [source],
      );
      let invoiceId = existing.rows[0]?.id;
      if (!invoiceId) {
        invoiceId = randomUUID();
        await tx.query(
          `INSERT INTO invoices (id, booking_id, property_id, period_start, period_end, amount_pence, status, source_key)
           VALUES ($1, $2, $3, $4::date, $5::date, $6, 'draft', $7)`,
          [invoiceId, booking.id, booking.property_id, start, endExclusive, amount, source],
        );
        invoices += 1;
      } else if (existing.rows[0].status === "draft") {
        await tx.query(`UPDATE invoices SET amount_pence = $2, booking_id = $3 WHERE id = $1 AND status = 'draft'`, [
          invoiceId,
          amount,
          booking.id,
        ]);
        await tx.query(`DELETE FROM charge_lines WHERE invoice_id = $1`, [invoiceId]);
      } else {
        continue;
      }
      for (const line of lines) {
        const lineKey = `charge:${booking.property_id}:${month}:${line.rateKey}:${line.from}`;
        await tx.query(
          `INSERT INTO charge_lines
             (id, invoice_id, property_id, period_start, period_end, rate_pence, nights, amount_pence, kind, rate_key, source_key)
           VALUES ($1, $2, $3, $4::date, $5::date, $6, $7, $8, 'council', $9, $10)
           ON CONFLICT (source_key) DO NOTHING`,
          [
            randomUUID(),
            invoiceId,
            booking.property_id,
            line.from,
            line.to,
            line.rate,
            line.nights,
            line.nights * line.rate,
            line.rateKey,
            lineKey,
          ],
        );
      }
    }
    return { payables, invoices };
  });
}

export function tokenHash(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
