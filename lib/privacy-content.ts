import { sql, ensureSchema } from "@/lib/db";
import { deepMerge, saveContent } from "@/lib/content-store";

export interface PrivacyContent {
  seo: { title: string; description: string; noIndex: boolean };
  hero: { eyebrow: string; title: string; subtitle: string };
  effectiveDate: string;
  intro: string;
  // Rich-text HTML from the admin's Tiptap editor (see RichTextEditor /
  // PrivacyContentForm), rendered directly on /privacy-policy. Replaced the
  // old numbered `sections` repeater -- see migrateLegacySections() below
  // for how any already-saved sections content is carried forward.
  policy: string;
}

// --- Legacy "sections" format -> HTML, used only to (a) build the default
// `policy` value below from the old default copy, and (b) transparently
// migrate any real content an admin already saved under the old shape the
// first time it's read after this change ships. New saves always go
// through the Tiptap editor and are already HTML.
interface LegacySection {
  title?: string;
  body?: string;
}

function escapeHtml(text: string): string {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function inlineLegacyMarkdown(text: string): string {
  return escapeHtml(text).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}

// Mirrors the parsing RichText.tsx did at render time (blank-line
// paragraphs, "- " bullet groups, "## " sub-headers, "**bold**" spans), so
// the migrated HTML renders identically to what's on the live site today.
function legacyBodyToHtml(body: string): string {
  const blocks = String(body || "")
    .split("\n\n")
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks
    .map((block) => {
      const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
      const isBulletBlock = lines.length > 0 && lines.every((l) => l.startsWith("- "));
      if (isBulletBlock) {
        return `<ul>${lines.map((l) => `<li>${inlineLegacyMarkdown(l.replace(/^-\s+/, ""))}</li>`).join("")}</ul>`;
      }
      if (block.startsWith("## ")) {
        return `<h3>${inlineLegacyMarkdown(block.replace(/^##\s+/, ""))}</h3>`;
      }
      return `<p>${inlineLegacyMarkdown(block)}</p>`;
    })
    .join("");
}

function legacySectionsToHtml(sections: LegacySection[]): string {
  return sections
    .map((s, i) => `<h2>${i + 1}. ${escapeHtml(s.title || "")}</h2>${legacyBodyToHtml(s.body || "")}`)
    .join("");
}

// The site's original default copy, kept only to seed the default `policy`
// HTML below -- not part of the exported shape anymore.
const LEGACY_DEFAULT_SECTIONS: LegacySection[] = [
  {
    title: "Information We Collect",
    body: "When you request a reservation, contact our team, or subscribe to updates about Miami Cruise & Boat Tour, we may collect:\n\n- Your name and email address\n- Your phone number\n- Your cruise date preference and number of guests\n- Any special requests you share with us",
  },
  {
    title: "How We Use Your Information",
    body: "We use the information you provide to:\n\n- Confirm reservations and respond to enquiries\n- Communicate departure details\n- Improve the booking experience on this website\n\nWe do not sell your personal information to third parties.",
  },
  {
    title: "Cookies",
    body: "This website may use cookies or similar local storage to remember your preferences and understand how visitors use the site. You can disable cookies in your browser settings, though some features may not work as intended.",
  },
  {
    title: "Third-Party Services",
    body: "Reservation requests submitted through this site are handled by our reservations team. We do not share your details with unrelated third parties except where required to fulfil your booking or comply with the law.",
  },
  {
    title: "Data Retention",
    body: "We retain reservation and contact information only as long as necessary to fulfil your booking, respond to your enquiry, and meet our legal and accounting obligations.",
  },
  {
    title: "Your Rights",
    body: "You may request access to, correction of, or deletion of the personal information we hold about you by contacting us at reservations@miamicruisetour.com.",
  },
  {
    title: "Contact Us",
    body: "Questions about this privacy policy or how your information is handled can be sent to reservations@miamicruisetour.com or via our contact page.",
  },
];

export const DEFAULT_PRIVACY_CONTENT: PrivacyContent = {
  seo: {
    title: "Privacy Policy | Miami Cruise & Boat Tour",
    description:
      "Privacy policy for the Miami Cruise & Boat Tour website — how we collect, use, and protect your information when you book a Miami boat tour.",
    noIndex: false,
  },
  hero: {
    eyebrow: "LEGAL",
    title: "Privacy Policy — Miami Cruise & Boat Tour",
    subtitle:
      "This page explains what information we collect when you visit the Miami Cruise & Boat Tour website, how we use it, and the choices you have.",
  },
  effectiveDate: "September 2026",
  intro:
    "Miami Cruise & Boat Tour (\"we,\" \"our,\" or \"us\") respects your privacy. This Privacy Policy explains what information we collect, how we use it, and the choices you have when you visit this website. By using this site, you agree to the practices described below.",
  policy: legacySectionsToHtml(LEGACY_DEFAULT_SECTIONS),
};

// If a row saved under the old `sections` array shape is read after this
// change ships (real admin-edited content, not just the coded default
// above), convert it to `policy` HTML on the fly so nothing an admin
// already published gets silently dropped. Runs at most once per row --
// once converted it's persisted back so later reads skip straight to the
// plain `policy` field.
function migrateLegacySections(raw: Record<string, unknown>): { content: Record<string, unknown>; migrated: boolean } {
  const hasPolicy = typeof raw.policy === "string" && raw.policy.trim().length > 0;
  const legacySections = Array.isArray(raw.sections) ? (raw.sections as LegacySection[]) : null;
  if (hasPolicy || !legacySections || legacySections.length === 0) {
    return { content: raw, migrated: false };
  }
  const { sections: _sections, ...rest } = raw as { sections?: unknown } & Record<string, unknown>;
  return { content: { ...rest, policy: legacySectionsToHtml(legacySections) }, migrated: true };
}

export async function getPrivacyContent(): Promise<PrivacyContent> {
  try {
    await ensureSchema();
    const rows = await sql`SELECT value FROM site_content WHERE key = 'privacy'`;
    const row = rows[0] as { value: string } | undefined;
    if (!row) return DEFAULT_PRIVACY_CONTENT;

    const parsed = JSON.parse(row.value) as Record<string, unknown>;
    const { content, migrated } = migrateLegacySections(parsed);
    const merged = deepMerge(DEFAULT_PRIVACY_CONTENT, content);

    if (migrated) {
      // Best-effort: persist the migrated shape so we don't reconvert on
      // every future read. Never let this fail the actual page render.
      saveContent("privacy", merged).catch((err) =>
        console.error("[getPrivacyContent] failed to persist migrated content:", err)
      );
    }

    return merged;
  } catch (err) {
    console.error("[getPrivacyContent] falling back to defaults due to:", err);
    return DEFAULT_PRIVACY_CONTENT;
  }
}

export async function savePrivacyContent(content: PrivacyContent): Promise<void> {
  return saveContent("privacy", content);
}
