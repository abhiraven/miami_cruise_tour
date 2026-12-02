"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const KEY = "analytics-consent";

function update(granted: boolean) {
  // Queue the update even if gtag.js has not loaded yet; it is applied in order.
  const w = window as any;
  w.dataLayer = w.dataLayer || [];
  if (typeof w.gtag !== "function") w.gtag = function () { w.dataLayer.push(arguments); };
  w.gtag("consent", "update", { analytics_storage: granted ? "granted" : "denied" });
}

// Analytics starts denied (see app/layout.js). This banner lets visitors
// allow or decline it; the choice is remembered in this browser.
export default function ConsentBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(KEY); } catch {}
    if (saved !== "granted" && saved !== "denied") setShow(true);
  }, []);

  function choose(granted: boolean) {
    try { localStorage.setItem(KEY, granted ? "granted" : "denied"); } catch {}
    update(granted);
    setShow(false);
  }

  if (!show) return null;
  return (
    <div role="region" aria-label="Analytics consent" className="fixed inset-x-0 bottom-0 z-50 border-t border-miami-mist bg-white p-4 shadow-lg">
      <div className="mx-auto flex max-w-4xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-miami-navy">
          We use analytics cookies to see which pages are useful. Allow them?{" "}
          <Link href="/privacy-policy" className="underline underline-offset-2">Privacy policy</Link>
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={() => choose(false)} className="rounded-full border border-miami-navy/40 px-4 py-2 text-sm font-semibold text-miami-navy">Decline</button>
          <button type="button" onClick={() => choose(true)} className="rounded-full bg-miami-navy px-4 py-2 text-sm font-semibold text-white">Allow</button>
        </div>
      </div>
    </div>
  );
}
