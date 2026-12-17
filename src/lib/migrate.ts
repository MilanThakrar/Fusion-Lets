import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import type { PGlite } from "@electric-sql/pglite";

export async function migrate(db: PGlite, directory = path.join(process.cwd(), "migrations")): Promise<string[]> {
  const files = readdirSync(/* turbopackIgnore: true */ directory)
    .filter((file) => file.endsWith(".sql"))
    .sort();
  const applied: string[] = [];
  for (const file of files) {
    const ready = await db.query<{ name: string | null }>(`SELECT to_regclass('public.schema_migrations') AS name`);
    if (ready.rows[0]?.name) {
      const done = await db.query(`SELECT 1 FROM schema_migrations WHERE name = $1`, [file]);
      if (done.rows.length) continue;
    }
    await db.exec(readFileSync(/* turbopackIgnore: true */ path.join(/* turbopackIgnore: true */ directory, file), "utf8"));
    await db.query(`INSERT INTO schema_migrations (name) VALUES ($1) ON CONFLICT DO NOTHING`, [file]);
    applied.push(file);
  }
  return applied;
}
