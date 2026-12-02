import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";
import { SITE_URL } from "@/lib/seo";

// After an admin save purges the cache, the next visitor (or PageSpeed/Googlebot)
// would trigger a slow cold render that also wakes the sleeping database. So we
// "warm" the main pages ourselves right after purging: visitors always get a ready page.
const WARM_BUDGET_MS = 8000;

export async function warmPages(): Promise<void> {
  const base = (process.env.SITE_URL || SITE_URL || "").replace(/\/$/, "");
  if (!base) return;
  const paths = ["/", "/blog", "/about", "/contact"];
  try {
    const rows = (await sql`SELECT slug FROM posts WHERE published = 1 ORDER BY created_at DESC LIMIT 20`) as unknown as { slug: string }[];
    for (const r of rows) paths.push(`/blog/${r.slug}`);
  } catch {
    // posts warm on first visit if the lookup fails
  }
  const hit = (p: string) =>
    fetch(base + p, { headers: { "user-agent": "cache-warmer" }, cache: "no-store", signal: AbortSignal.timeout(WARM_BUDGET_MS) }).catch(() => null);
  await hit(paths[0]);
  const rest = paths.slice(1);
  while (rest.length) await Promise.all(rest.splice(0, 4).map(hit));
}

export function withRevalidate<A extends unknown[], R extends Response>(
  handler: (...args: A) => R | Promise<R>
) {
  return async (...args: A): Promise<R> => {
    const res = await handler(...args);
    if (res && res.status < 400) {
      try {
        revalidatePath("/", "layout");
      } catch (err) {
        console.error("[revalidate] revalidatePath failed:", err);
        return res;
      }
      try {
        await Promise.race([warmPages(), new Promise((r) => setTimeout(r, WARM_BUDGET_MS))]);
      } catch (err) {
        console.error("[revalidate] warm-up failed:", err);
      }
    }
    return res;
  };
}
