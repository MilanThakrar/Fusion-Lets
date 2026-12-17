import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const root = path.resolve(import.meta.dirname, "..");

function filesUnder(dir: string): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) found.push(...filesUnder(full));
    else if (/\.(tsx|ts|css)$/.test(entry)) found.push(full);
  }
  return found;
}

test("public pages, header, footer, sitemap and robots do not name the staff path", () => {
  const paths = [
    ...filesUnder(path.join(root, "src/app/(site)")),
    path.join(root, "src/components/site-header.tsx"),
    path.join(root, "src/components/site-footer.tsx"),
    path.join(root, "src/components/brand.tsx"),
    path.join(root, "src/app/sitemap.ts"),
    path.join(root, "src/app/robots.ts"),
    path.join(root, "src/lib/public-routes.ts"),
  ];
  const hits = paths.filter((file) => readFileSync(file, "utf8").includes("/admin"));
  assert.deepEqual(hits, []);
});
