export const SITE_URL = "https://www.miamicruisetour.com";
export const SITE_NAME = "Miami Cruise & Boat Tour";

type OgImage = { url: string; width: number; height: number; alt: string };

export const DEFAULT_OG_IMAGE: OgImage = {
  url: `${SITE_URL}/og-default.jpg`,
  width: 1200,
  height: 630,
  alt: "Miami Cruise & Boat Tour: independent booking guide",
};

// A page's `openGraph` replaces the parent's entirely, so every page builds the
// complete object (url, type, site name, image) through this helper.
export function buildSocialMeta({
  title,
  description,
  path = "/",
  image,
  type = "website",
}: {
  title: string;
  description?: string;
  path?: string;
  image?: { url: string; alt?: string };
  type?: "website" | "article";
}) {
  const og: OgImage = image
    ? { url: image.url, width: 1200, height: 630, alt: image.alt || title }
    : DEFAULT_OG_IMAGE;
  return {
    openGraph: { title, description, url: path, type, siteName: SITE_NAME, locale: "en_US", images: [og] },
    twitter: { card: "summary_large_image" as const, title, description, images: [og.url] },
  };
}

export function pageAlternates(path = "/") {
  return { canonical: path, languages: { en: path, "x-default": path } };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

export function stripHtml(html: string | null | undefined): string {
  return String(html || "")
    .replace(/<\/(p|li|h[1-6]|div|tr)>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}
