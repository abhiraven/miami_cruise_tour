// Per-placement tracking for GetYourGuide links: appends the placement to the
// existing `cmp` campaign tag so bookings can be attributed per button.
const SAFE = /[^a-z0-9_-]+/gi;

export function withTracking(url: string, placement?: string): string {
  const raw = String(url || "").trim();
  if (!raw || !placement) return raw;
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return raw;
  }
  if (!/(^|\.)getyourguide\.[a-z.]+$/i.test(parsed.hostname)) return raw;
  const tag = String(placement).replace(SAFE, "-").replace(/^-+|-+$/g, "").toLowerCase();
  if (!tag) return raw;
  const existing = parsed.searchParams.get("cmp");
  parsed.searchParams.set("cmp", existing ? (existing.endsWith(`-${tag}`) ? existing : `${existing}-${tag}`) : `site-${tag}`);
  return parsed.toString();
}
