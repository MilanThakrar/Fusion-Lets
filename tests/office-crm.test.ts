import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { migrate } from "../src/lib/migrate";
import { seed } from "../src/lib/seed";
import { id } from "../src/lib/ids";
import { withAccount } from "../src/lib/store";
import { ageOn, boroughFromPostcode, daysInMonth, partMonthPence } from "../src/lib/office-rules";
import { randomBytes } from "node:crypto";

async function fresh() {
  process.env.FUSION_ACCOUNT_PASSWORD = randomBytes(18).toString("base64url");
  process.env.FUSION_MFA_SECRET = "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP";
  process.env.FUSION_DATA_DIR = mkdtempSync(path.join(tmpdir(), "fusion-office-"));
  const db = new PGlite();
  await migrate(db);
  await seed(db);
  return db;
}

test("ages, boroughs and part months use UK calendar rules", () => {
  assert.equal(ageOn("2014-03-09", "2026-12-17"), 12);
  assert.equal(ageOn("1986-06-18", "2026-12-17"), 40);
  assert.equal(boroughFromPostcode("HA1 2AB"), "Harrow");
  assert.equal(boroughFromPostcode("HA9 4EF"), "Brent");
  assert.equal(boroughFromPostcode("UB8 3CD"), "Hillingdon");
  assert.equal(daysInMonth("2026-12-01"), 31);
  const part = partMonthPence(150000, "2026-12-01", "2026-12-16");
  assert.equal(part.days, 15);
  assert.equal(part.daily, Math.round(150000 / 31));
  assert.equal(part.amount, part.daily * 15);
});

test("office seed keeps Maple available, Birch reserved and Oak in void", async () => {
  const db = await fresh();
  const rows = await db.query<{ address_line: string; status: string }>(
    `SELECT p.address_line, pr.status
     FROM property_profiles pr JOIN properties p ON p.id = pr.property_id
     ORDER BY p.address_line`,
  );
  const byAddress = Object.fromEntries(rows.rows.map((row) => [row.address_line, row.status]));
  assert.equal(byAddress["3 Maple Way"], "available");
  assert.equal(byAddress["5 Birch Court"], "reserved");
  assert.equal(byAddress["19 Oak Lane"], "void");
  const form = await db.query<{ missing_fields: string }>(`SELECT missing_fields FROM booking_forms WHERE reference = 'BF-441'`);
  assert.match(form.rows[0].missing_fields, /Photo ID/i);
});

test("a landlord cannot read office CRM tables", async () => {
  const db = await fresh();
  const profiles = await withAccount(db, id.accAmira, (tx) => tx.query(`SELECT property_id FROM property_profiles`));
  const voids = await withAccount(db, id.accAmira, (tx) => tx.query(`SELECT id FROM voids`));
  const forms = await withAccount(db, id.accAmira, (tx) => tx.query(`SELECT id FROM booking_forms`));
  assert.equal(profiles.rows.length, 0);
  assert.equal(voids.rows.length, 0);
  assert.equal(forms.rows.length, 0);
});

test("staff can read rent reviews, key status and landlord recharges", async () => {
  const db = await fresh();
  const reviews = await withAccount(db, id.avery, (tx) => tx.query<{ status: string }>(`SELECT status FROM rent_reviews`));
  const keys = await withAccount(db, id.avery, (tx) => tx.query<{ status: string }>(`SELECT status FROM keys_held`));
  const recharges = await withAccount(db, id.avery, (tx) =>
    tx.query<{ amount_pence: number }>(`SELECT amount_pence FROM landlord_recharges`),
  );
  const hidden = await withAccount(db, id.accAmira, (tx) => tx.query(`SELECT id FROM landlord_recharges`));
  assert.ok(reviews.rows.some((row) => row.status === "pending"));
  assert.ok(keys.rows.some((row) => row.status === "checked_out"));
  assert.equal(Number(recharges.rows[0]?.amount_pence), 62000);
  assert.equal(hidden.rows.length, 0);
});

test("staff can read availability and a held reservation cannot be duplicated", async () => {
  const db = await fresh();
  const available = await withAccount(db, id.avery, (tx) =>
    tx.query<{ address_line: string }>(
      `SELECT p.address_line FROM property_profiles pr JOIN properties p ON p.id = pr.property_id WHERE pr.status = 'available'`,
    ),
  );
  assert.ok(available.rows.some((row) => row.address_line === "3 Maple Way"));
  await assert.rejects(
    () =>
      db.query(
        `INSERT INTO reservations (id, property_id, reserved_on, expires_on, status)
         VALUES (gen_random_uuid(), '22222222-2222-4222-8222-222222222206', '2026-12-17', '2026-12-24', 'held')`,
      ),
    /one_held_reservation|duplicate|unique/i,
  );
});
