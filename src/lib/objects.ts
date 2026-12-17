import { mkdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";

let cachedKey = "\0";
let cachedDir = "";

/** Directory for fictional document files. Hosted disks may reject the app folder, so fall back to a writable temp directory. */
export function objectDirectory(): string {
  const override = process.env.FUSION_DATA_DIR?.trim() ?? "";
  if (cachedDir && cachedKey === override) return cachedDir;
  const preferred = override
    ? [path.join(override, "objects")]
    : [path.join(process.cwd(), ".data", "objects")];
  const candidates = [...preferred, path.join(os.tmpdir(), "fusion-lets", "objects")];
  let last: unknown;
  for (const dir of candidates) {
    try {
      mkdirSync(dir, { recursive: true });
      cachedKey = override;
      cachedDir = dir;
      return dir;
    } catch (error) {
      last = error;
    }
  }
  throw last instanceof Error ? last : new Error("Could not prepare document storage.");
}
