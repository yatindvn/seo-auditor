/** The address to audit, cleaned up in the browser before it goes to the server:
 *  trimmed, `https://` added when no scheme is given, and null for anything that
 *  isn't an http(s) web address with a real host name. */
export function normalizeAuditUrl(input: string): string | null {
  const raw = (input || "").trim();
  if (!raw || /\s/.test(raw)) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`;
  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  const host = url.hostname;
  if (!host || host.startsWith(".") || host.endsWith(".")) return null;
  if (host !== "localhost" && !host.includes(".")) return null;
  // A bare domain reads better without the trailing slash URL adds.
  if (url.pathname === "/" && !url.search && !url.hash) return `${url.protocol}//${url.host}`;
  return url.toString();
}
