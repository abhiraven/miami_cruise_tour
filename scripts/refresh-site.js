// Refreshes the live site's cached pages + sitemap after running a DB script.
//   npm run refresh
// Needs REVALIDATE_SECRET in .env.local (same value as in Vercel -> Environment Variables).

const fs = require("fs");
const path = require("path");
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

(async () => {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) { console.error("REVALIDATE_SECRET is not set in .env.local"); process.exit(1); }
  const base = process.env.SITE_URL || "https://www.miamicruisetour.com";
  const res = await fetch(`${base}/api/revalidate`, { method: "POST", headers: { "x-revalidate-secret": secret } });
  console.log(res.status, await res.text());
  if (!res.ok) process.exit(1);
})().catch((e) => { console.error(e); process.exit(1); });
