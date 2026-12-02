"use client";

import type { ReactNode } from "react";
import { withTracking } from "@/lib/tracking";

type Props = {
  href: string;
  placement: string;
  product?: string;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
};

// Outbound booking link: sponsored rel, new tab for external URLs, per-placement
// tracking tag, and a GA4 "affiliate_click" event. Internal links (/... or #...)
// are rendered as plain same-tab links.
export default function AffiliateLink({ href, placement, product, className, children, ...rest }: Props) {
  const external = /^https?:\/\//i.test(href || "");
  const tracked = external ? withTracking(href, placement) : href;

  function handleClick() {
    try {
      const w = window as unknown as { gtag?: (...a: unknown[]) => void };
      if (external && typeof w.gtag === "function") {
        w.gtag("event", "affiliate_click", { placement, product: product || "", page_path: window.location.pathname });
      }
    } catch {
      // analytics must never block the visitor
    }
  }

  return (
    <a
      href={tracked}
      target={external ? "_blank" : undefined}
      rel={external ? "sponsored noopener" : undefined}
      onClick={handleClick}
      className={className}
      {...rest}
    >
      {children}
    </a>
  );
}
