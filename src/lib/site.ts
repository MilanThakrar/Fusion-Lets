/** Published address. Never taken from the Host or X-Forwarded-Host header. */
export const siteOrigin = "https://fusion-lets.apps.grok.bot";

/** Absolute URL on the published site. `path` may include a query string. */
export function absoluteUrl(path: string): string {
  const target = path.startsWith("/") ? path : `/${path}`;
  return new URL(target, `${siteOrigin}/`).href;
}
