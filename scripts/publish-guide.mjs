// Publishes the cornerstone guide (saved as a draft by seo-guide.mjs) and gives it a cover
// photo taken from this site's own homepage images if it has none yet.
//   node scripts/publish-guide.mjs           -> DRY RUN
//   node scripts/publish-guide.mjs --apply   -> publishes
import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

const SLUG = "miami-boat-tour-guide";
const APPLY = process.argv.includes("--apply");
const envPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const eq = t.indexOf("=");
    if (eq === -1) continue;
    const k = t.slice(0, eq).trim();
    let v = t.slice(eq + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    if (!(k in process.env)) process.env[k] = v;
  }
}
if (!process.env.DATABASE_URL) { console.error("DATABASE_URL is not set (.env.local)."); process.exit(1); }
const sql = neon(process.env.DATABASE_URL);

const rows = await sql`SELECT id, title, published, cover_image FROM posts WHERE slug = ${SLUG}`;
if (!rows[0]) { console.log(`Guide "${SLUG}" not found. Run: node scripts/seo-guide.mjs --apply`); process.exit(1); }
const post = rows[0];

// Pick a cover from the homepage content (hero photos first, then tour/package cards).
let cover = post.cover_image || null;
let coverAlt = null;
if (!cover) {
  const home = await sql`SELECT value FROM site_content WHERE key = 'home'`;
  if (home[0]) {
    const h = JSON.parse(home[0].value);
    const cands = [
      [h?.hero?.collageMainImage, h?.hero?.collageMainImageAlt],
      [h?.hero?.backgroundImage, h?.hero?.backgroundImageAlt],
      ...((h?.packages || h?.tours || []).map((t) => [t?.image, t?.imageAlt || t?.title])),
    ];
    const ok = cands.find(([u]) => typeof u === "string" && /^(https:\/\/|\/)/.test(u) && !/\.svg($|\?)/i.test(u));
    if (ok) { cover = ok[0]; coverAlt = ok[1] || post.title; }
  }
}
console.log(APPLY ? "== APPLY ==" : "== DRY RUN ==");
console.log(`${SLUG}: published ${post.published} -> 1`);
console.log(`cover: ${post.cover_image ? "keeps its own cover" : cover ? cover : "none found (the site's default blog cover is used)"}`);
if (!APPLY) { console.log("\nRe-run with --apply to publish."); process.exit(0); }
if (!post.cover_image && cover) {
  await sql`UPDATE posts SET cover_image = ${cover}, cover_image_alt = ${coverAlt} WHERE id = ${post.id}`;
}
await sql`UPDATE posts SET published = 1, created_at = NOW(), updated_at = NOW() WHERE id = ${post.id}`;
console.log("Published. Run `npm run refresh` (or save any page in Admin) so it appears on the site.");
