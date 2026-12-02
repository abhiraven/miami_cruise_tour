// Rewrites the Miami sunset-cruise post, which was a single 48-word paragraph about a
// "Sunset Party Cruise" that none of the linked tours offers. New version: ~450 words,
// facts from the GetYourGuide sunset cruise page (75 min, Bayside Marketplace,
// English & Spanish commentary), booking links and internal links.
//   node scripts/fix-sunset-post.mjs           -> DRY RUN
//   node scripts/fix-sunset-post.mjs --apply   -> writes (backup first)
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
const SLUG = "best-time-to-book-miami-sunset-cruise";
const POST = {
 "seo_title": "Best Time for a Miami Sunset Cruise (Times & Tips)",
 "meta_description": "When to book a Miami sunset cruise: sunset times through the year, the best months, how far ahead to book, and what the 75-minute Biscayne Bay cruise includes.",
 "excerpt": "Sunset times, the best months and how far ahead to book a 75-minute sunset cruise on Biscayne Bay.",
 "content": "<p>A sunset cruise is one of the easiest ways to see Miami from the water: the skyline turns gold, the waterfront homes on Biscayne Bay light up, and the heat of the day is gone. The trick is booking the right day and the right departure. Here is how to time it.</p>\n<h2>How Long Is a Miami Sunset Cruise?</h2>\n<p>The <a href=\"https://www.getyourguide.com/miami-l176/miami-biscayne-bay-sunset-boat-cruise-millionaire-homes-t476714/?partner_id=6WVF80I&utm_medium=online_publisher&cmp=vacayin-miamicruise\" target=\"_blank\" rel=\"noopener noreferrer sponsored\">Biscayne Bay sunset cruise</a> lasts about <strong>75 minutes</strong>. It leaves from Bayside Marketplace in downtown Miami, passes the skyline and Millionaire's Row, and has commentary in English and Spanish. Food and drinks are available to buy on board.</p>\n<h2>When Is Sunset in Miami?</h2>\n<p>Sunset in Miami moves by almost three hours across the year. It is earliest in late November and early December, around 5:30 pm, and latest in late June, around 8:15 pm. Sunset cruises shift their departure time to match, so always check the time shown for your date before booking.</p>\n<h2>The Best Months for a Sunset Cruise</h2>\n<ul>\n<li><strong>November to April:</strong> dry season, with clear evenings, lower humidity and the most reliable sunsets. This is also the busiest period, so book a few days ahead.</li>\n<li><strong>May to October:</strong> hot and humid, with short afternoon storms that usually clear by evening. Hurricane season runs from June to November, so keep an eye on the forecast.</li>\n</ul>\n<h2>How Far Ahead Should You Book?</h2>\n<p>For weekends and the winter season, book at least a few days ahead. On weekdays outside peak season you can often book the day before. Most cruises sold through our booking partner offer free cancellation up to 24 hours before departure, so booking early carries little risk.</p>\n<h2>Sunset Cruise or Daytime Cruise?</h2>\n<p>Choose a sunset cruise for the light, the cooler air and the skyline at dusk. Choose a daytime sightseeing cruise if you want clearer views of the homes on Star Island and Fisher Island, or if you are travelling with young children. The <a href=\"https://www.getyourguide.com/miami-l176/miami-biscayne-bay-millionaire-s-homes-sightseeing-cruise-t643959/?partner_id=6WVF80I&utm_medium=online_publisher&cmp=vacayin-miamicruise\" target=\"_blank\" rel=\"noopener noreferrer sponsored\">Millionaires' Homes sightseeing cruise</a> lasts about 1.5 hours and runs several times a day. Read our guide on whether <a href=\"https://www.miamicruisetour.com/blog/is-a-miami-boat-tour-worth-it\">a Miami boat tour is worth it</a>.</p>\n<h2>Tips for a Sunset Cruise</h2>\n<ul>\n<li>Arrive at Bayside Marketplace early to find the boat and check in.</li>\n<li>Bring a light layer; it can be breezy on the water after dark.</li>\n<li>Sit on the side facing west (towards the skyline) for the best light.</li>\n<li>For a private evening, look at the <a href=\"https://www.getyourguide.com/miami-l176/miami-private-yacht-cruise-with-captain-and-soft-drinks-t1123703/?partner_id=6WVF80I&utm_medium=online_publisher&cmp=vacayin-miamicruise\" target=\"_blank\" rel=\"noopener noreferrer sponsored\">37ft private yacht with champagne</a> instead.</li>\n</ul>\n<p>Ready to choose? <a href=\"https://www.miamicruisetour.com/#tickets\">Compare Miami boat tours and prices</a>.</p>"
};
const rows = await sql`SELECT * FROM posts WHERE slug = ${SLUG}`;
if (!rows[0]) { console.log("Post not found:", SLUG); process.exit(0); }
const words = (h) => String(h || "").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
console.log(APPLY ? "== APPLY ==" : "== DRY RUN (nothing written) ==");
console.log(`${SLUG}: words ${words(rows[0].content)} -> ${words(POST.content)} | title -> "${POST.seo_title}" (${POST.seo_title.length})`);
if (!APPLY) { console.log("\nRe-run with --apply to write."); process.exit(0); }
const file = path.join(here, `backup-post-sunset-${Date.now()}.json`);
fs.writeFileSync(file, JSON.stringify(rows[0], null, 2));
await sql`UPDATE posts SET content = ${POST.content}, seo_title = ${POST.seo_title}, meta_description = ${POST.meta_description}, excerpt = ${POST.excerpt}, updated_at = NOW() WHERE slug = ${SLUG}`;
console.log("Backup:", file, "\nDone. Save any page in Admin so the post refreshes.");
