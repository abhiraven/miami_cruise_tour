// Blog fixes for all published posts:
//  - posts written with <h4> section headings (no <h2>) get proper <h2>/<h3> structure
//  - each post gets a short "More Miami boat tour planning guides" block linking the other
//    posts and the cruise comparison (only the homepage link existed before)
//   node scripts/fix-blog-posts.mjs           -> DRY RUN
//   node scripts/fix-blog-posts.mjs --apply   -> writes (backup first)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { neon } from "@neondatabase/serverless";

const here = path.dirname(fileURLToPath(import.meta.url));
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
const SITE = "https://www.miamicruisetour.com";
const MARK = "More Miami boat tour planning guides";

const posts = await sql`SELECT id, slug, title, content FROM posts WHERE published = 1 ORDER BY created_at DESC`;
console.log(APPLY ? "== APPLY ==" : "== DRY RUN (nothing written) ==");
const updates = [];
for (const p of posts) {
  let html = String(p.content || "");
  const notes = [];
  if (!/<h2[\s>]/i.test(html) && /<h4[\s>]/i.test(html)) {
    html = html.replace(/<h3([\s>])/gi, "<h4$1").replace(/<\/h3>/gi, "</h4>"); // keep relative order
    html = html.replace(/<h4([\s>])/gi, "<h2$1").replace(/<\/h4>/gi, "</h2>");
    notes.push("h4 section headings -> h2");
  }
  if (!html.includes(MARK)) {
    const others = posts.filter((o) => o.slug !== p.slug);
    const block =
      `<h2>${MARK}</h2><ul>` +
      others.map((o) => `<li><a href="${SITE}/blog/${o.slug}">${o.title}</a></li>`).join("") +
      `<li><a href="${SITE}/#tickets">Compare Miami boat tours and prices</a></li></ul>`;
    html = html + "\n" + block;
    notes.push(`added ${others.length + 1} internal links`);
  }
  if (html !== p.content) {
    updates.push({ id: p.id, slug: p.slug, html });
    console.log(`${p.slug}: ${notes.join(", ")}`);
  }
}
if (!updates.length) { console.log("Nothing to change."); process.exit(0); }
if (!APPLY) { console.log("\nRe-run with --apply to write."); process.exit(0); }
const file = path.join(here, `backup-posts-${Date.now()}.json`);
fs.writeFileSync(file, JSON.stringify(posts, null, 2));
for (const u of updates) await sql`UPDATE posts SET content = ${u.html}, updated_at = NOW() WHERE id = ${u.id}`;
console.log("Backup:", file, "\nDone. Run `npm run refresh` (or save any page in Admin).");
