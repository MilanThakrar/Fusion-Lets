import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import robots from "../src/app/robots";
import sitemap from "../src/app/sitemap";
import { absoluteUrl, siteOrigin } from "../src/lib/site";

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

test("canonical links, redirects and the sitemap use the published address", () => {
  assert.equal(siteOrigin, "https://fusion-lets.apps.grok.bot");
  assert.equal(absoluteUrl("/"), "https://fusion-lets.apps.grok.bot/");
  assert.equal(absoluteUrl("/admin?mfa=1"), "https://fusion-lets.apps.grok.bot/admin?mfa=1");
  assert.equal(absoluteUrl("/guaranteed-rent"), "https://fusion-lets.apps.grok.bot/guaranteed-rent");
  const urls = sitemap().map((entry) => entry.url);
  assert.ok(urls.every((url) => url.startsWith(`${siteOrigin}/`)));
  assert.equal(urls[0], "https://fusion-lets.apps.grok.bot/");
  assert.equal(robots().sitemap, "https://fusion-lets.apps.grok.bot/sitemap.xml");

  const sources = filesUnder(path.join(root, "src"));
  const hostBuilt = sources.filter((file) => {
    const text = readFileSync(file, "utf8");
    return text.includes("x-forwarded-host") || text.includes('headers().get("host")') || text.includes("headers().get('host')");
  });
  assert.deepEqual(hostBuilt, []);

  const redirects = sources.filter((file) => /redirect\(/.test(readFileSync(file, "utf8")));
  const bare = redirects.filter((file) => {
    const text = readFileSync(file, "utf8");
    return /redirect\(\s*["'`]/.test(text) || /redirect\(await destinationFor/.test(text) || /redirect\(next\)/.test(text);
  });
  assert.deepEqual(bare, []);
});
