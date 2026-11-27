import { sql, ensureSchema } from "@/lib/db";
import { deepMerge, saveContent } from "@/lib/content-store";
import { img } from "@/lib/images";

export interface AboutContent {
  seo: { title: string; description: string; noIndex: boolean };
  hero: { eyebrow: string; title: string; subtitle: string };
  images: { src: string; alt: string }[];
  // Rich-text HTML from the admin's Tiptap editor (see RichTextEditor /
  // AboutContentForm), rendered directly on /about. Replaced the old
  // `sections` repeater -- see migrateLegacySections() below for how any
  // already-saved sections content is carried forward.
  story: string;
}

// --- Legacy "sections" format -> HTML, used only to (a) build the default
// `story` value below from the old default copy, and (b) transparently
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

// Unlike Privacy's old sections (which went through a pseudo-markdown
// RichText renderer), About's sections were always rendered as one plain,
// unparsed paragraph per section (`<p>{section.body}</p>` -- see the prior
// app/about/page.tsx), so the faithful migration is a straight escape
// into a single <p>, no blank-line/bullet/bold parsing, and no numbering
// (the old page never numbered these sections).
function legacySectionsToHtml(sections: LegacySection[]): string {
  return sections
    .map((s) => `<h3>${escapeHtml(s.title || "")}</h3><p>${escapeHtml(s.body || "")}</p>`)
    .join("");
}

// The site's original default copy, kept only to seed the default `story`
// HTML below -- not part of the exported shape anymore.
const LEGACY_DEFAULT_SECTIONS: LegacySection[] = [
  {
    title: "A Day on the Water, Not Just a Sightseeing Trip",
    body: "Miami Cruise & Boat Tour was built around one idea: Miami looks completely different from Biscayne Bay. Where a car or a walking tour shows you the city from the outside, a boat tour puts you right in the middle of it — the downtown skyline rising out of the water, Star Island's celebrity mansions along the shoreline, and the open Atlantic just past the causeway. We work with a small fleet of Coast Guard-certified boats departing from a marina in downtown Miami, pairing sightseeing cruises with live-DJ sunset sailings and private yacht charters, so there's a way to spend a day on the water that fits whatever kind of trip you're having.",
  },
  {
    title: "Our Promise",
    body: "Whether you book the Sightseeing Boat Tour, the Sunset Party Cruise, or a Private Yacht Charter, every guest gets the same thing: a certified boat, a licensed crew, and a clear view of Miami from the water. We keep group sizes comfortable and departures on schedule, so the only thing you have to plan is what to wear.",
  },
  {
    title: "Sunset-First Design",
    body: "Our sunset departures are timed around golden hour, not a fixed clock — so the skyline is turning gold right as your cruise reaches open water, instead of after the light is already gone.",
  },
  {
    title: "Real Boats, Real Crews",
    body: "Every vessel in our fleet is Coast Guard-certified and crewed by a licensed captain, whether you're on a 90-minute sightseeing cruise or a private yacht charter built around your own route.",
  },
];

export const DEFAULT_ABOUT_CONTENT: AboutContent = {
  seo: {
    title: "About Us | Miami Cruise & Boat Tour",
    description:
      "Learn about the team behind Miami Cruise & Boat Tour — Biscayne Bay sightseeing cruises, sunset party sailings, and private yacht charters departing from downtown Miami.",
    noIndex: false,
  },
  hero: {
    eyebrow: "About Us",
    title: "The Story Behind Miami Cruise & Boat Tour",
    subtitle: "A Miami day built around the skyline, the open bay, and time on the water.",
  },
  images: [
    { src: img("galleryHarbor", 700), alt: "Aerial view of the Miami harbor where our boats depart" },
    { src: img("galleryMarina", 700), alt: "A marina dock lined with boats in Miami" },
    { src: img("gallerySkyline", 700), alt: "Miami's skyline seen from across the bay during the day" },
  ],
  story: legacySectionsToHtml(LEGACY_DEFAULT_SECTIONS),
};

// If a row saved under the old `sections` array shape is read after this
// change ships (real admin-edited content, not just the coded default
// above), convert it to `story` HTML on the fly so nothing an admin
// already published gets silently dropped. Runs at most once per row --
// once converted it's persisted back so later reads skip straight to the
// plain `story` field.
function migrateLegacySections(raw: Record<string, unknown>): { content: Record<string, unknown>; migrated: boolean } {
  const hasStory = typeof raw.story === "string" && raw.story.trim().length > 0;
  const legacySections = Array.isArray(raw.sections) ? (raw.sections as LegacySection[]) : null;
  if (hasStory || !legacySections || legacySections.length === 0) {
    return { content: raw, migrated: false };
  }
  const { sections: _sections, ...rest } = raw as { sections?: unknown } & Record<string, unknown>;
  return { content: { ...rest, story: legacySectionsToHtml(legacySections) }, migrated: true };
}

export async function getAboutContent(): Promise<AboutContent> {
  try {
    await ensureSchema();
    const rows = await sql`SELECT value FROM site_content WHERE key = 'about'`;
    const row = rows[0] as { value: string } | undefined;
    if (!row) return DEFAULT_ABOUT_CONTENT;

    const parsed = JSON.parse(row.value) as Record<string, unknown>;
    const { content, migrated } = migrateLegacySections(parsed);
    const merged = deepMerge(DEFAULT_ABOUT_CONTENT, content);

    if (migrated) {
      // Best-effort: persist the migrated shape so we don't reconvert on
      // every future read. Never let this fail the actual page render.
      saveContent("about", merged).catch((err) =>
        console.error("[getAboutContent] failed to persist migrated content:", err)
      );
    }

    return merged;
  } catch (err) {
    console.error("[getAboutContent] falling back to defaults due to:", err);
    return DEFAULT_ABOUT_CONTENT;
  }
}

export async function saveAboutContent(content: AboutContent): Promise<void> {
  return saveContent("about", content);
}
