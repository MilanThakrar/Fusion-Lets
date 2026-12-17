import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Db } from "./sql";
import { hashPassword } from "./passwords";

const PDF = Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n");
const OBJECT_KEYS = ["owner-cedar", "gas-cedar", "council-cedar", "resident-cedar", "former-cedar"];

function objectDir(): string {
  return path.join(process.env.FUSION_DATA_DIR ?? path.join(process.cwd(), ".data"), "objects");
}

/** Rewrite the small fictional PDFs. Hosted disk does not keep files across restarts. */
export function ensureSeedFiles(): void {
  const dir = objectDir();
  mkdirSync(dir, { recursive: true });
  for (const key of OBJECT_KEYS) writeFileSync(path.join(dir, key), PDF);
}

/**
 * Apply sign-in secrets from the environment. Nothing here is a password.
 * Accounts stay unable to sign in until FUSION_ACCOUNT_PASSWORD is set.
 * Staff verification stays unset until FUSION_MFA_SECRET is set.
 */
export async function seed(db: Db): Promise<void> {
  ensureSeedFiles();
  const password = process.env.FUSION_ACCOUNT_PASSWORD?.trim() ?? "";
  const mfa = process.env.FUSION_MFA_SECRET?.trim() ?? "";
  if (password) {
    const hash = await hashPassword(password);
    await db.query(`UPDATE accounts SET password_hash = $1, updated_at = now() WHERE password_hash = 'pending-env'`, [hash]);
  }
  if (mfa) {
    await db.query(
      `UPDATE accounts SET mfa_secret = $1, updated_at = now() WHERE mfa_enabled = true AND mfa_secret IS NULL`,
      [mfa],
    );
  }
}
