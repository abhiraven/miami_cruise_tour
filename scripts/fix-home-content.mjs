// Writes the corrected homepage copy (lib/home-fixes.mjs) back to the database, so the
// admin panel shows the same text as the live page. Claims, the hero price badge,
// the departure table, meeting point, FAQ, package cards and unsupported claims are corrected.
//   node scripts/fix-home-content.mjs           -> DRY RUN
//   node scripts/fix-home-content.mjs --apply   -> writes (backup first)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { neon } from "@neondatabase/serverless";
import { fixHomeContent } from "../lib/home-fixes.mjs";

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
const rows = await sql`SELECT value FROM site_content WHERE key = 'home'`;
if (!rows[0]) { console.log("No saved Home content. Nothing to do."); process.exit(0); }
const live = JSON.parse(rows[0].value);
const next = fixHomeContent(live);
const diff = [];
(function cmp(a, b, where) {
  if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b)) { diff.push(where); return; }
  if (a && typeof a === "object") { for (const k of new Set([...Object.keys(a), ...Object.keys(b || {})])) cmp(a?.[k], b?.[k], `${where}.${k}`); return; }
  if (a !== b) diff.push(`${where}\n   - ${String(a).slice(0, 120)}\n   + ${String(b).slice(0, 120)}`);
})(live, next, "home");
console.log(APPLY ? "== APPLY ==" : "== DRY RUN (nothing written) ==");
diff.forEach((d) => console.log("CHANGE", d));
if (!diff.length) { console.log("Nothing to change."); process.exit(0); }
if (!APPLY) { console.log("\nRe-run with --apply to write."); process.exit(0); }
const file = path.join(here, `backup-home-${Date.now()}.json`);
fs.writeFileSync(file, JSON.stringify(live, null, 2));
await sql`UPDATE site_content SET value = ${JSON.stringify(next)}, updated_at = NOW() WHERE key = 'home'`;
console.log("Backup:", file, "\nDone. Run `npm run refresh` (or save any page in Admin).");
