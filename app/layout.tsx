import "./globals.css";
import type { Metadata } from "next";
import Script from "next/script";
import { Outfit } from "next/font/google";
import SiteChrome from "@/components/SiteChrome";
import { getSiteChromeContent } from "@/lib/site-chrome-content";
import ConsentBanner from "@/components/ConsentBanner";
import JsonLd from "@/components/JsonLd";
import { SITE_URL, SITE_NAME, buildSocialMeta, pageAlternates } from "@/lib/seo";

// Outfit is the single font family used everywhere on the site — headings,
// body copy, nav, buttons, forms, badges, all of it. next/font/google
// self-hosts it as a variable font at build time (no runtime request to
// fonts.googleapis.com, no render-blocking stylesheet, no layout shift)
// and exposes it as one CSS variable that tailwind.config.ts's
// font-display / font-sans / font-serif all resolve to, so there is only
// ever one typeface on the page regardless of which utility class is used.
const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const TITLE = "Miami Boat Tours 2026 | Biscayne Bay Cruises & Yacht Charters";
const DESCRIPTION =
  "Compare Miami boat tours: Biscayne Bay sightseeing cruises past Millionaire's Row, sunset cruises and private yacht charters. Check prices and book online.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  ...buildSocialMeta({ title: TITLE, description: DESCRIPTION, path: "/" }),
  alternates: pageAlternates("/"),
};

const SITE_SCHEMA = [
  { "@context": "https://schema.org", "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/og-default.jpg`, description: "Independent guide to Miami boat tours and Biscayne Bay cruises. Not a boat operator." },
  { "@context": "https://schema.org", "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: SITE_NAME, inLanguage: "en", publisher: { "@id": `${SITE_URL}/#organization` } },
];

// The root layout fetches the admin-editable navbar/footer content on every
// request and threads it down through SiteChrome — which is why every page
// under it needs to render dynamically rather than being statically
// generated at build time (see the "force-dynamic" export on each page).

// This site's GA4 measurement ID — hardcoded rather than pulled from
// NEXT_PUBLIC_GA_ID so tracking works out of the box without needing that
// env var configured in every deploy environment.
// Placeholder until a real Miami Cruise & Boat Tour GA4 property ID is
// provided -- do not reuse another site's measurement ID here.
// Google Tag Manager container for this site. Analytics tags are configured inside GTM.
const GTM_ID = "GTM-P7QMKBC8";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // A transient DB hiccup here shouldn't take the whole site down with it —
  // getSiteChromeContent() already falls back to defaults internally, but
  // wrap defensively anyway since this runs on every single page.
  let chrome;
  try {
    chrome = await getSiteChromeContent();
  } catch (err) {
    console.error("[RootLayout] getSiteChromeContent() failed, using defaults:", err);
    const { DEFAULT_SITE_CHROME_CONTENT } = await import("@/lib/site-chrome-content");
    chrome = DEFAULT_SITE_CHROME_CONTENT;
  }

  return (
    <html lang="en" className={outfit.variable}>
      <body className="font-sans antialiased">
        <JsonLd data={SITE_SCHEMA} />
        {/* Consent default runs first and remembers the visitor's earlier choice;
            GTM tags respect it (consent mode). The banner updates it on Allow/Decline. */}
        <Script id="consent-default" strategy="beforeInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
            var c = null; try { c = localStorage.getItem('analytics-consent'); } catch (e) {}
            window.gtag('consent', 'default', { analytics_storage: c === 'granted' ? 'granted' : 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', wait_for_update: 500 });
            window.gtag('js', new Date());
          `}
        </Script>
        <Script id="gtm-init" strategy="afterInteractive">
          {`
            window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
          `}
        </Script>
        <Script src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} strategy="afterInteractive" />
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <SiteChrome chrome={chrome}>{children}</SiteChrome>
        <ConsentBanner />
      </body>
    </html>
  );
}

// Neon compute fix: public pages are cached (ISR, `force-static` on each
// public page) instead of querying the database on every request, so the
// Neon compute can scale to zero between edits. Every successful admin save
// calls revalidatePath("/", "layout") (see lib/revalidate), so edits still
// appear on the live site immediately. Admin pages stay force-dynamic.
export const revalidate = 86400; // admin saves purge instantly; this is only a daily safety refresh
