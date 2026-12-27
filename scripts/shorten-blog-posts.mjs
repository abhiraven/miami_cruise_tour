// Shortens long blog posts (over ~1,300 words) without touching their structure:
//  - every H2/H3 heading stays (these are what each post ranks for)
//  - each section keeps its first paragraphs (2 normally, 3 for quick-answer / FAQ /
//    conclusion sections) and its first list (max 5 items)
//  - paragraphs containing a link (internal or booking) are always kept
//  - tables are kept; at most 2 images per post
//  - the "More ... planning guides" link block is kept as-is
// Also applies the SEO title / meta description fixes listed in META below.
// Booking boxes are added to every post by the site code, so posts stay profitable.
//
//   node scripts/shorten-blog-posts.mjs           -> DRY RUN (word counts before/after)
//   node scripts/shorten-blog-posts.mjs --apply   -> writes (backup first)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { neon } from "@neondatabase/serverless";

const here = path.dirname(fileURLToPath(import.meta.url));
const APPLY = process.argv.includes("--apply");
// Long cornerstone guides are meant to be long: never shorten them.
const KEEP_LONG = /(visitor-guide|river-cruise-guide|danube-cruise-guide|boat-tour-guide|dinner-cruise-guide)$/;
const MIN_WORDS = 1300; // posts shorter than this are left alone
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

// Per-site SEO fixes (slug -> fields). Only listed fields are changed.
const META = JSON.parse(process.env.BLOG_META_JSON || "null") || {};

const words = (html) => String(html || "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;

// Split editor HTML into top-level blocks, respecting nesting of the same tag.
function blocks(html) {
  const out = [];
  let i = 0;
  const s = String(html || "");
  while (i < s.length) {
    const open = s.slice(i).match(/^\s*<([a-z][a-z0-9]*)\b[^>]*?(\/?)>/i);
    if (!open) {
      const next = s.indexOf("<", i + 1);
      const end = next === -1 ? s.length : next;
      const text = s.slice(i, end);
      if (text.trim()) out.push({ tag: "#text", html: text });
      i = end;
      continue;
    }
    const tag = open[1].toLowerCase();
    const start = i;
    let pos = i + open[0].length;
    if (open[2] === "/" || ["hr", "br", "img"].includes(tag)) {
      out.push({ tag, html: s.slice(start, pos) });
      i = pos;
      continue;
    }
    let depth = 1;
    const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, "gi");
    re.lastIndex = pos;
    let m;
    while (depth > 0 && (m = re.exec(s))) {
      depth += m[1] ? -1 : 1;
      pos = re.lastIndex;
    }
    if (depth > 0) pos = s.length;
    out.push({ tag, html: s.slice(start, pos) });
    i = pos;
  }
  return out;
}

const KEEP_MORE = /quick answer|faq|frequently|final|bottom line|verdict|conclusion|summary|so,? (is|which)|our (tip|recommendation|choice)|planning guides|ready/i;

function shorten(html) {
  const bl = blocks(html);
  const out = [];
  let section = { heading: "intro", p: 0, lists: 0 };
  let images = 0;
  let guides = false;
  for (const b of bl) {
    const isHeading = /^h[1-6]$/.test(b.tag);
    if (isHeading) {
      const text = b.html.replace(/<[^>]+>/g, "");
      guides = /planning guides/i.test(text);
      section = { heading: text, p: 0, lists: 0 };
      out.push(b.html);
      continue;
    }
    if (guides) { out.push(b.html); continue; }
    const hasLink = /<a\s/i.test(b.html);
    const limitP = KEEP_MORE.test(section.heading) ? 3 : 2;
    if (b.tag === "p" || b.tag === "#text") {
      if (!b.html.replace(/<[^>]+>/g, "").trim()) continue;
      section.p += 1;
      if (section.p <= limitP || hasLink) out.push(b.html);
      continue;
    }
    if (b.tag === "ul" || b.tag === "ol") {
      section.lists += 1;
      if (section.lists === 1 || hasLink) {
        let n = 0;
        out.push(b.html.replace(/<li\b[\s\S]*?<\/li>/gi, (li) => (++n <= 5 || /<a\s/i.test(li) ? li : "")));
      }
      continue;
    }
    if (b.tag === "figure" || b.tag === "img") {
      if (++images <= 2) out.push(b.html);
      continue;
    }
    if (b.tag === "table" || b.tag === "div" || b.tag === "blockquote") {
      if (b.tag === "blockquote" && section.p >= limitP && !hasLink) continue;
      out.push(b.html);
      continue;
    }
    out.push(b.html);
  }
  return out.join("\n");
}

if (!process.env.DATABASE_URL) { console.error("DATABASE_URL is not set (.env.local)."); process.exit(1); }
const sql = neon(process.env.DATABASE_URL);
const posts = await sql`SELECT id, slug, content, seo_title, meta_description FROM posts WHERE published = 1 ORDER BY created_at DESC`;
console.log(APPLY ? "== APPLY ==" : "== DRY RUN (nothing written) ==");
const updates = [];
for (const p of posts) {
  if (KEEP_LONG.test(p.slug)) { console.log(`${p.slug}: cornerstone guide (kept long)`); continue; }
  const before = words(p.content);
  const next = { content: p.content, seo_title: p.seo_title, meta_description: p.meta_description };
  const notes = [];
  if (before > MIN_WORDS) {
    next.content = shorten(p.content);
    notes.push(`words ${before} -> ${words(next.content)}`);
  } else notes.push(`words ${before} (kept)`);
  const m = META[p.slug];
  if (m?.seo_title && m.seo_title !== p.seo_title) { next.seo_title = m.seo_title; notes.push(`title -> "${m.seo_title}" (${m.seo_title.length})`); }
  if (m?.meta_description && m.meta_description !== p.meta_description) { next.meta_description = m.meta_description; notes.push(`meta -> ${m.meta_description.length} chars`); }
  console.log(`${p.slug}: ${notes.join(" | ")}`);
  if (next.content !== p.content || next.seo_title !== p.seo_title || next.meta_description !== p.meta_description) updates.push({ id: p.id, ...next });
}
if (!updates.length) { console.log("Nothing to change."); process.exit(0); }
if (!APPLY) { console.log("\nRe-run with --apply to write."); process.exit(0); }
const file = path.join(here, `backup-posts-shorten-${Date.now()}.json`);
fs.writeFileSync(file, JSON.stringify(posts, null, 2));
for (const u of updates) {
  await sql`UPDATE posts SET content = ${u.content}, seo_title = ${u.seo_title}, meta_description = ${u.meta_description}, updated_at = NOW() WHERE id = ${u.id}`;
}
console.log("Backup:", file, "\nDone. Save any page in Admin (or `npm run refresh`) so the live posts update.");
