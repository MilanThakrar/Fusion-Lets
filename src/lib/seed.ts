import { writeFileSync } from "node:fs";
import path from "node:path";
import { objectDirectory } from "./objects";
import { hashPassword } from "./passwords";
import type { Db } from "./sql";

const PDF = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n");
const OBJECT_KEYS = ["owner-cedar", "gas-cedar", "council-cedar", "resident-cedar", "former-cedar"];

/** Rewrite the small fictional PDFs. Hosted disk does not keep files across restarts. */
export function ensureSeedFiles(): void {
  const dir = objectDirectory();
  for (const key of OBJECT_KEYS) writeFileSync(path.join(/* turbopackIgnore: true */ dir, key), PDF);
}

/**
 * Apply sign-in secrets from the environment. Nothing here is a password.
 * When FUSION_ACCOUNT_PASSWORD is set, every account receives that password hash.
 * Accounts stay unable to sign in until that password is set.
 * Staff accounts whose authenticator secret is still null stay unverified until FUSION_MFA_SECRET is set.
 */
export async function applyAccountSecrets(db: Db): Promise<void> {
  const password = process.env.FUSION_ACCOUNT_PASSWORD?.trim() ?? "";
  const mfa = process.env.FUSION_MFA_SECRET?.trim() ?? "";
  if (password) {
    const hash = await hashPassword(password);
    await db.query(`UPDATE accounts SET password_hash = $1, updated_at = now()`, [hash]);
  }
  if (mfa) {
    await db.query(
      `UPDATE accounts SET mfa_secret = $1, updated_at = now() WHERE mfa_enabled = true AND mfa_secret IS NULL`,
      [mfa],
    );
  }
}

export async function seed(db: Db): Promise<void> {
  try {
    ensureSeedFiles();
  } catch {
    // A read-only folder must not block sign-in. The next start retries the files.
  }
  await applyAccountSecrets(db);
}
