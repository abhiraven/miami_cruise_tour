import AffiliateLink from "@/components/AffiliateLink";
import { normalizeExternalUrl } from "@/lib/url";

type Tour = { id?: string; title: string; price?: string; url?: string };

// Compact booking box inside blog posts (after the intro and at the end), using
// the same packages, partner prices and tracked links as the homepage.
export default function BlogBookCta({
  tours = [],
  placement = "blog-inline",
  title = "Compare Miami boat tours",
}: {
  tours?: Tour[];
  placement?: string;
  title?: string;
}) {
  const items = (tours || []).filter((t) => t?.url && /^https?:/i.test(t.url) && t?.price).slice(0, 2);
  if (!items.length) return null;
  return (
    <aside className="not-prose my-8 rounded-2xl border border-miami-gold/50 bg-miami-pearl p-4 sm:p-5" aria-label="Booking options">
      <p className="font-display text-base font-bold text-miami-navy">{title}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {items.map((t) => (
          <div key={t.id || t.title} className="flex flex-col justify-between rounded-xl border border-miami-mist bg-white p-3">
            <p className="text-sm font-semibold leading-snug text-miami-navy">{t.title}</p>
            <div className="mt-3 flex items-end justify-between gap-2">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-miami-gray">Partner price from</div>
                <div className="font-display text-xl font-bold text-miami-navy">{t.price}</div>
              </div>
              <AffiliateLink
                href={normalizeExternalUrl(t.url || "")}
                placement={placement}
                product={t.id}
                className="btn btn-gold !px-4 !py-2 text-xs"
              >
                Check availability
              </AffiliateLink>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-miami-gray">Prices are set by our booking partner and can change. Affiliate links: we may earn a commission at no extra cost to you.</p>
    </aside>
  );
}
