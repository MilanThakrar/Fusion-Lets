import assert from "node:assert/strict";
import { chmodSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { runBillingMonth } from "../src/lib/billing-run";
import { mfaPath } from "../src/lib/authz";
import { illustrativeIncome } from "../src/lib/income";
import { id } from "../src/lib/ids";
import { migrate } from "../src/lib/migrate";
import { referralSchemesAreDistinct } from "../src/lib/referrals";
import { ensureSeedFiles, seed } from "../src/lib/seed";
import {
  acceptCertificate,
  accessRecord,
  activate,
  addCertificateVersion,
  allocateToInvoice,
  approveAdjustment,
  assignRole,
  closeRepair,
  convertEnquiry,
  createBooking,
  decemberSnapshot,
  forceGrantInsert,
  invite,
  issueInvoice,
  listOccupiers,
  login,
  logout,
  proposeAdjustment,
  propertiesFor,
  readSession,
  requestPasswordReset,
  resetPassword,
  revokeAccess,
  runReminders,
  saveEnquiry,
  saveUpload,
  searchParties,
  tryRewriteIssuedInvoice,
  visibleRepairEvents,
  workQueue,
} from "../src/lib/store";
import { randomBytes } from "node:crypto";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
let password = "";
let mfaSecret = "";

function randomBase32(length = 32): string {
  const bytes = randomBytes(length);
  return [...bytes].map((value) => alphabet[value % alphabet.length]).join("");
}

async function fresh() {
  password = randomBytes(18).toString("base64url");
  mfaSecret = randomBase32();
  process.env.FUSION_ACCOUNT_PASSWORD = password;
  process.env.FUSION_MFA_SECRET = mfaSecret;
  process.env.FUSION_DATA_DIR = mkdtempSync(path.join(tmpdir(), "fusion-"));
  const db = new PGlite();
  await migrate(db);
  await seed(db);
  return db;
}

test("worked keep example matches the published figures", async () => {
  const { agentKeep, fusionKeep, keepDifference } = await import("../src/lib/keep-example");
  assert.equal(agentKeep(), 17297);
  assert.equal(fusionKeep(), 19800);
  assert.equal(keepDifference(), 2503);
});

test("private income example rounds to £20,154", () => {
  const result = illustrativeIncome({
    monthlyRent: 2000,
    emptyWeeks: 3,
    feePercent: 10,
    privateAnnualCosts: 200,
    guaranteedMonthly: 1800,
    guaranteedAnnualCosts: 200,
  });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.privateAnnual, 20154);
    assert.equal(result.guaranteedAnnual, 21400);
    assert.equal(result.illustrative, true);
  }
});

test("income rejects negative amounts, weeks above 52 and fees above 100", () => {
  assert.equal(illustrativeIncome({ monthlyRent: -1, emptyWeeks: 0, feePercent: 0, privateAnnualCosts: 0, guaranteedMonthly: 0, guaranteedAnnualCosts: 0 }).ok, false);
  assert.equal(illustrativeIncome({ monthlyRent: 1, emptyWeeks: 53, feePercent: 0, privateAnnualCosts: 0, guaranteedMonthly: 0, guaranteedAnnualCosts: 0 }).ok, false);
  assert.equal(illustrativeIncome({ monthlyRent: 1, emptyWeeks: 0, feePercent: 101, privateAnnualCosts: 0, guaranteedMonthly: 0, guaranteedAnnualCosts: 0 }).ok, false);
});

test("public and agent referral schemes stay distinct", () => {
  assert.equal(referralSchemesAreDistinct(), true);
});

test("an enquiry saved twice with one request id is one lead", async () => {
  const db = await fresh();
  const input = {
    requestId: "11111111-2222-4333-8444-555555555555",
    source: "rent-offer",
    name: "Pat Landlord",
    email: "pat.landlord@example.com",
    phone: "02038794293",
    postcode: "HA1 2AB",
    message: "Three bedroom house",
    companyUrl: "",
  };
  const first = await saveEnquiry(db, input);
  const second = await saveEnquiry(db, input);
  assert.equal(first.ok, true);
  assert.equal(second.ok, true);
  if (first.ok && second.ok) {
    assert.equal(first.duplicate, false);
    assert.equal(second.duplicate, true);
    assert.equal(first.id, second.id);
  }
  const count = await db.query<{ count: string }>(
    `SELECT count(*)::text AS count FROM enquiries WHERE request_id = $1`,
    [input.requestId],
  );
  assert.equal(count.rows[0].count, "1");
  const notes = await db.query<{ count: string }>(
    `SELECT count(*)::text AS count FROM notification_outbox WHERE trigger_key = $1`,
    [`enquiry:${input.requestId}`],
  );
  assert.equal(notes.rows[0].count, "1");
});

test("a database error does not report success and stores nothing", async () => {
  const db = await fresh();
  await db.exec(`
    CREATE OR REPLACE FUNCTION fail_enquiry() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN
      IF NEW.email = 'db-error@example.com' THEN
        RAISE EXCEPTION 'could not write enquiry' USING ERRCODE = '53100';
      END IF;
      RETURN NEW;
    END $$;
    CREATE TRIGGER enquiries_fail BEFORE INSERT ON enquiries FOR EACH ROW EXECUTE FUNCTION fail_enquiry();
  `);
  const before = await db.query<{ count: string }>(`SELECT count(*)::text AS count FROM enquiries`);
  const result = await saveEnquiry(db, {
    requestId: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee",
    source: "contact",
    name: "Error Case",
    email: "db-error@example.com",
    message: "Hello",
  });
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.error, /could not save/i);
  const after = await db.query<{ count: string }>(`SELECT count(*)::text AS count FROM enquiries`);
  assert.equal(after.rows[0].count, before.rows[0].count);
});

test("insurance referrals reject household case details", async () => {
  const db = await fresh();
  const result = await saveEnquiry(db, {
    requestId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    source: "insurance",
    name: "Claims handler",
    email: "handler@insurer.example",
    message: "Household name and medical details for case ref 12",
  });
  assert.equal(result.ok, false);
});

test("council enquiries reject household case details", async () => {
  const db = await fresh();
  const result = await saveEnquiry(db, {
    requestId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    source: "council",
    name: "Laura Desk",
    email: "laura.desk@harrow.gov.uk",
    message: "Household name and medical details for case ref 12",
  });
  assert.equal(result.ok, false);
});

test("staff sign-in opens a session from the password and logout revokes it", async () => {
  const db = await fresh();
  const admin = await login(db, "milan@fusionlets.co.uk", password);
  assert.equal(admin.ok, true);
  if (!admin.ok || admin.mfaRequired || !admin.token) return assert.fail("Administrator sign-in still asked for a verification code");
  assert.equal(await readSession(db, admin.token), id.avery);
  const previous = await login(db, "avery.cole@fusionlets.example", password);
  assert.equal(previous.ok, false);
  const started = await login(db, "maya.patel@fusionlets.example", password);
  assert.equal(started.ok, true);
  if (!started.ok || started.mfaRequired || !started.token) return assert.fail("Staff sign-in still asked for a verification code");
  assert.equal(await readSession(db, started.token), id.maya);
  await logout(db, started.token);
  assert.equal(await readSession(db, started.token), null);
  const denied = await accessRecord(db, null, "property", id.cedar);
  assert.equal(denied.ok, false);
  if (!denied.ok) assert.equal(denied.status, 401);
});

test("process start applies the current account password and leaves staff authenticators in place", async () => {
  const db = await fresh();
  const avery = await db.query<{ password_hash: string; mfa_secret: string | null }>(
    `SELECT password_hash, mfa_secret FROM accounts WHERE email = 'milan@fusionlets.co.uk'`,
  );
  assert.notEqual(avery.rows[0].password_hash, "pending-env");
  assert.ok(avery.rows[0].mfa_secret);
  const landlord = await db.query<{ mfa_secret: string | null }>(
    `SELECT mfa_secret FROM accounts WHERE email = 'amira.shah@fusionlets.example'`,
  );
  assert.equal(landlord.rows[0].mfa_secret, null);
  const firstHash = avery.rows[0].password_hash;
  const firstSecret = avery.rows[0].mfa_secret;
  const previousPassword = password;
  const nextPassword = `${randomBytes(18).toString("base64url")}!`;
  process.env.FUSION_ACCOUNT_PASSWORD = nextPassword;
  process.env.FUSION_MFA_SECRET = randomBase32();
  await seed(db);
  const again = await db.query<{ password_hash: string; mfa_secret: string | null }>(
    `SELECT password_hash, mfa_secret FROM accounts WHERE email = 'milan@fusionlets.co.uk'`,
  );
  assert.notEqual(again.rows[0].password_hash, firstHash);
  assert.equal(again.rows[0].mfa_secret, firstSecret);
  const oldPassword = await login(db, "milan@fusionlets.co.uk", previousPassword);
  assert.equal(oldPassword.ok, false);
  const signedIn = await login(db, "milan@fusionlets.co.uk", nextPassword);
  assert.equal(signedIn.ok, true);
  if (signedIn.ok) assert.equal(signedIn.mfaRequired, false);
});

test("seed files still write when the preferred folder is not writable", () => {
  const locked = mkdtempSync(path.join(tmpdir(), "fusion-locked-"));
  chmodSync(locked, 0o555);
  const previous = process.env.FUSION_DATA_DIR;
  process.env.FUSION_DATA_DIR = locked;
  try {
    ensureSeedFiles();
  } finally {
    if (previous === undefined) delete process.env.FUSION_DATA_DIR;
    else process.env.FUSION_DATA_DIR = previous;
    chmodSync(locked, 0o755);
  }
});

test("each role can open its own record and not another person's", async () => {
  const db = await fresh();
  const amiraCedar = await accessRecord(db, id.accAmira, "property", id.cedar);
  const amiraElm = await accessRecord(db, id.accAmira, "property", id.elm);
  assert.equal(amiraCedar.ok, true);
  assert.equal(amiraElm.ok, false);
  const jordanSelf = await accessRecord(db, id.accJordan, "occupier", id.jordan);
  const jordanAlex = await accessRecord(db, id.accJordan, "occupier", id.alex);
  assert.equal(jordanSelf.ok, true);
  assert.equal(jordanAlex.ok, false);
  const mayaCedar = await accessRecord(db, id.maya, "property", id.cedar);
  const mayaWillow = await accessRecord(db, id.maya, "property", id.willow);
  assert.equal(mayaCedar.ok, true);
  assert.equal(mayaWillow.ok, false);
  const billingNote = await db.query<{ id: string }>(`SELECT id FROM household_notes LIMIT 1`);
  const note = await accessRecord(db, id.owen, "household-note", billingNote.rows[0].id);
  assert.equal(note.ok, false);
  const council = await accessRecord(db, id.accAmira, "document", id.docCouncilCedar);
  const ownerDoc = await accessRecord(db, id.accAmira, "document", id.docOwnerCedar);
  assert.equal(council.ok, false);
  assert.equal(ownerDoc.ok, true);
  const formerFile = await accessRecord(db, id.accFormer, "document", id.docResidentCedar);
  const jordanFile = await accessRecord(db, id.accJordan, "document", id.docResidentCedar);
  assert.equal(formerFile.ok, false);
  assert.equal(jordanFile.ok, true);
});

test("revoked access cannot read a record that was previously allowed", async () => {
  const db = await fresh();
  const session = await login(db, "amira.shah@fusionlets.example", password);
  assert.equal(session.ok && !session.mfaRequired, true);
  if (!session.ok || session.mfaRequired) return;
  assert.equal((await accessRecord(db, id.accAmira, "property", id.cedar)).ok, true);
  assert.equal((await revokeAccess(db, id.avery, id.accAmira)).ok, true);
  assert.equal(await readSession(db, session.token), null);
  const after = await accessRecord(db, id.accAmira, "property", id.cedar);
  assert.equal(after.ok, false);
});

test("staff cannot grant themselves a role", async () => {
  const db = await fresh();
  const denied = await assignRole(db, id.maya, id.maya, "administrator");
  assert.equal(denied.ok, false);
  const forced = await forceGrantInsert(db, id.maya, id.maya, "administrator");
  assert.equal(forced.ok, false);
  const allowed = await assignRole(db, id.avery, id.theo, "management");
  assert.equal(allowed.ok, true);
});

test("invitations are single use and require an existing party", async () => {
  const db = await fresh();
  const missing = await invite(db, id.avery, "new.person@example.com", "landlord", "00000000-0000-4000-8000-000000000000");
  assert.equal(missing.ok, false);
  const created = await invite(db, id.avery, "sam.green.login@example.com", "landlord", id.sam);
  assert.equal(created.ok, true);
  if (!created.ok) return;
  const chosen = randomBytes(18).toString("base64url");
  const first = await activate(db, created.token, chosen);
  const second = await activate(db, created.token, chosen);
  assert.equal(first.ok, true);
  assert.equal(second.ok, false);
  const reset = await requestPasswordReset(db, "sam.green.login@example.com");
  assert.equal(reset.notified, true);
  if (!reset.token) return;
  const replacement = randomBytes(18).toString("base64url");
  assert.equal((await resetPassword(db, reset.token, replacement)).ok, true);
  assert.equal((await resetPassword(db, reset.token, replacement)).ok, false);
  const outbox = await db.query<{ count: string }>(
    `SELECT count(*)::text AS count FROM notification_outbox WHERE channel = 'staging' AND subject IN ('Activation', 'Password reset')`,
  );
  assert.ok(Number(outbox.rows[0].count) >= 2);
});

test("Amira has two properties, Willow links back, and Sam has none", async () => {
  const db = await fresh();
  const amira = await propertiesFor(db, id.accAmira);
  assert.deepEqual(
    amira.rows.map((row) => row.address_line).sort(),
    ["14 Cedar Road", "26 Willow Close"],
  );
  const willow = await accessRecord(db, id.accAmira, "property", id.willow);
  assert.equal(willow.ok, true);
  const back = await propertiesFor(db, id.accAmira);
  assert.equal(back.rows.length, 2);
  const search = await searchParties(db, "Sam Green");
  const sam = search.rows.find((row) => row.display_name === "Sam Green");
  assert.ok(sam);
  assert.equal(sam?.properties, "0");
  const converted = await convertEnquiry(db, id.avery, id.enquirySam, "Sam Green");
  assert.equal(converted.ok, true);
  if (converted.ok) {
    assert.equal(converted.source, "rent-offer");
    assert.equal(converted.properties, 0);
  }
});

test("overlapping bookings yield one success and back-to-back stays are allowed", async () => {
  const db = await fresh();
  const [first, second] = await Promise.all([
    createBooking(db, { propertyId: id.elm, reference: "BK-OVER-1", council: "Brent", start: "2027-04-01", depart: "2027-05-01", nightly: 9500 }),
    createBooking(db, { propertyId: id.elm, reference: "BK-OVER-2", council: "Brent", start: "2027-04-10", depart: "2027-05-10", nightly: 9500 }),
  ]);
  const successes = [first, second].filter((result) => result.ok);
  assert.equal(successes.length, 1);
  const next = await createBooking(db, {
    propertyId: id.elm,
    reference: "BK-BACK",
    council: "Brent",
    start: "2027-05-01",
    depart: "2027-06-01",
    nightly: 9500,
  });
  if (first.ok) assert.equal(next.ok, true);
  const outside = await createBooking(db, {
    propertyId: id.elm,
    reference: "BK-OUT",
    council: "Brent",
    start: "2029-01-01",
    depart: "2029-02-01",
    nightly: 9500,
  });
  assert.equal(outside.ok, false);
  const kept = await db.query<{ count: string }>(`SELECT count(*)::text AS count FROM placements WHERE property_id = $1`, [id.cedar]);
  assert.equal(kept.rows[0].count, "2");
});

test("a new certificate stays pending until review, and a bad upload leaves no version", async () => {
  const db = await fresh();
  const before = await db.query<{ count: string }>(`SELECT count(*)::text AS count FROM document_versions`);
  const rejected = await saveUpload(db, id.maya, {
    propertyId: id.cedar,
    title: "Notes",
    bytes: Buffer.from("this is plain text"),
  });
  assert.equal(rejected.ok, false);
  const after = await db.query<{ count: string }>(`SELECT count(*)::text AS count FROM document_versions`);
  assert.equal(after.rows[0].count, before.rows[0].count);
  const mismatch = await saveUpload(db, id.maya, {
    propertyId: id.cedar,
    bookingId: id.bookWillow,
    title: "Wrong booking",
    bytes: Buffer.from("%PDF-1.4\n"),
  });
  assert.equal(mismatch.ok, false);
  const added = await addCertificateVersion(db, id.priya, id.reqGasCedar, Buffer.from("%PDF-1.4\n"));
  assert.equal(added.ok, true);
  const stillExpired = await db.query<{ status: string }>(`SELECT status FROM certificates WHERE id = $1`, [id.certGasCedar]);
  assert.equal(stillExpired.rows[0].status, "expired");
  if (!added.ok) return;
  const accepted = await acceptCertificate(db, id.priya, added.id);
  assert.equal(accepted.ok, true);
  const oldRow = await db.query<{ status: string }>(`SELECT status FROM certificates WHERE id = $1`, [id.certGasCedar]);
  const newRow = await db.query<{ status: string }>(`SELECT status FROM certificates WHERE id = $1`, [added.id]);
  assert.equal(oldRow.rows[0].status, "superseded");
  assert.equal(newRow.rows[0].status, "current");
});

test("work queue on 17 December 2026 shows the exposure and reminders dedupe", async () => {
  const db = await fresh();
  const queue = await workQueue(db, "2026-12-17");
  assert.equal(queue.counts.urgent, 1);
  assert.equal(queue.counts.due30, 3);
  assert.equal(queue.counts.due60, 2);
  assert.equal(queue.exposureNights, 16);
  assert.match(queue.exposureProperty, /Willow/);
  const titles = queue.items.map((item) => item.title);
  assert.ok(titles.includes("Gas safety overdue"));
  assert.ok(titles.includes("Electrical report"));
  assert.equal(queue.items.find((item) => item.title === "Electrical report")?.dueOn, "2027-01-06");
  assert.equal(queue.items.find((item) => item.title === "Booking end" && item.property.includes("Willow"))?.dueOn, "2027-01-15");
  const first = await runReminders(db);
  const second = await runReminders(db);
  assert.ok(first.created >= 1);
  assert.equal(second.created, 0);
  assert.equal(first.created, second.created + first.created);
});

test("closing a repair is visible to the current resident only", async () => {
  const db = await fresh();
  assert.equal((await closeRepair(db, id.maya, id.repairTap, "The kitchen tap repair is complete.")).ok, true);
  const jordan = await visibleRepairEvents(db, id.accJordan, id.repairTap);
  const alex = await visibleRepairEvents(db, id.accAlex, id.repairTap);
  const former = await visibleRepairEvents(db, id.accFormer, id.repairTap);
  assert.ok(jordan.rows.some((row) => row.body.includes("complete")));
  assert.equal(alex.rows.length, 0);
  assert.equal(former.rows.length, 0);
});

test("December 2026 billing fixture and the billing safeguards", async () => {
  const db = await fresh();
  const snapshot = await decemberSnapshot(db);
  assert.equal(snapshot.occupancyPercent, 75);
  assert.equal(snapshot.amiraPence, 357000);
  assert.equal(snapshot.spreadPence, 96900);
  assert.equal(snapshot.spreadPercent, 12.1);
  assert.equal(snapshot.forecastPence, 802900);
  assert.equal(snapshot.payablePence, 706000);
  assert.equal(snapshot.issuedDebtPence, 0);

  const empty = await runBillingMonth(db, "2024-01");
  assert.equal(empty.payables, 0);
  assert.equal(empty.invoices, 0);

  const again = await Promise.all([runBillingMonth(db, "2026-05"), runBillingMonth(db, "2026-05")]);
  assert.ok(again[0].payables + again[1].payables >= 1);
  const may = await db.query<{ count: string }>(
    `SELECT count(*)::text AS count FROM payables WHERE period_start = '2026-05-01'`,
  );
  assert.equal(may.rows[0].count, "3");

  await db.query(`UPDATE bookings SET departs_on = '2026-12-10' WHERE id = $1`, [id.bookElm]);
  await runBillingMonth(db, "2026-12");
  const elm = await db.query<{ amount_pence: number; status: string }>(
    `SELECT amount_pence, status FROM invoices WHERE property_id = $1 AND period_start = '2026-12-01'`,
    [id.elm],
  );
  assert.equal(elm.rows[0].status, "draft");
  assert.equal(Number(elm.rows[0].amount_pence), 9 * 9500);

  await db.query(`UPDATE booking_rates SET ends_on = '2026-12-16' WHERE booking_id = $1`, [id.bookWillow]);
  await db.query(
    `INSERT INTO booking_rates (id, booking_id, starts_on, ends_on, nightly_rate_pence, rate_key)
     VALUES (gen_random_uuid(), $1, '2026-12-16', '2027-01-15', 8100, 'willow-81')`,
    [id.bookWillow],
  );
  await runBillingMonth(db, "2026-12");
  const lines = await db.query<{ nights: number; rate_pence: number }>(
    `SELECT nights, rate_pence FROM charge_lines WHERE property_id = $1 AND period_start >= '2026-12-01' AND period_start < '2027-01-01' ORDER BY period_start`,
    [id.willow],
  );
  assert.equal(lines.rows.length, 2);
  assert.equal(Number(lines.rows[0].nights), 15);
  assert.equal(Number(lines.rows[1].nights), 16);

  const cedar = await db.query<{ id: string; amount_pence: number }>(
    `SELECT id, amount_pence FROM invoices WHERE property_id = $1 AND period_start = '2026-12-01'`,
    [id.cedar],
  );
  assert.equal((await issueInvoice(db, id.owen, cedar.rows[0].id)).ok, true);
  const issuedDebt = await db.query<{ sum: string }>(
    `SELECT COALESCE(SUM(amount_pence), 0)::text AS sum FROM invoices WHERE status = 'issued'`,
  );
  assert.equal(Number(issuedDebt.rows[0].sum), Number(cedar.rows[0].amount_pence));
  const drafts = await db.query<{ sum: string }>(
    `SELECT COALESCE(SUM(amount_pence), 0)::text AS sum FROM invoices WHERE status = 'draft'`,
  );
  assert.ok(Number(drafts.rows[0].sum) > 0);
  assert.equal((await allocateToInvoice(db, cedar.rows[0].id, 100000, "part-pay-1")).ok, true);
  assert.equal((await allocateToInvoice(db, cedar.rows[0].id, 100000, "part-pay-1")).ok, true);
  const over = await allocateToInvoice(db, cedar.rows[0].id, Number(cedar.rows[0].amount_pence), "part-pay-2");
  assert.equal(over.ok, false);
  const locked = await tryRewriteIssuedInvoice(db, cedar.rows[0].id, 1);
  assert.equal(locked.ok, false);
  const proposed = await proposeAdjustment(db, id.owen, cedar.rows[0].id, -5000, "Agreed credit", "adj-1");
  assert.equal(proposed.ok, true);
  if (!proposed.ok) return;
  assert.equal((await approveAdjustment(db, id.owen, proposed.id)).ok, false);
  const approved = await approveAdjustment(db, id.helen, proposed.id);
  assert.equal(approved.ok, true);
  if (approved.ok) assert.equal(approved.invoiceUnchanged, true);
});

test("verification continues only to a known portal", () => {
  assert.equal(mfaPath("staff"), "/admin?mfa=1");
  assert.equal(mfaPath("landlord"), "/landlord/login?mfa=1");
  assert.equal(mfaPath("occupier"), "/occupier/login?mfa=1");
  assert.equal(mfaPath("//evil.example"), null);
  assert.equal(mfaPath("/evil.example"), null);
  assert.equal(mfaPath("landlord/../../admin"), null);
});

test("a property manager sees occupiers only for assigned homes", async () => {
  const db = await fresh();
  const maya = (await listOccupiers(db, id.maya)).map((row) => row.display_name).sort();
  const theo = (await listOccupiers(db, id.theo)).map((row) => row.display_name).sort();
  const avery = (await listOccupiers(db, id.avery)).map((row) => row.display_name).sort();
  assert.deepEqual(maya, ["Casey Lee", "Jordan Ellis", "Sam Former"]);
  assert.deepEqual(theo, ["Alex Hill"]);
  assert.deepEqual(avery, ["Alex Hill", "Casey Lee", "Jordan Ellis", "Sam Former"]);
  const billing = await listOccupiers(db, id.owen);
  assert.deepEqual(billing, []);
});

test("repeated sign-in failures stop before the password is accepted", async () => {
  const db = await fresh();
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const denied = await login(db, "amira.shah@fusionlets.example", "wrong-password");
    assert.equal(denied.ok, false);
  }
  const locked = await login(db, "amira.shah@fusionlets.example", password);
  assert.equal(locked.ok, false);
  const other = await login(db, "daniel.reed@fusionlets.example", password);
  assert.equal(other.ok, true);
});
