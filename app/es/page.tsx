import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import AffiliateLink from "@/components/AffiliateLink";
import JsonLd from "@/components/JsonLd";
import { getHomeContent } from "@/lib/home-content";
import { normalizeExternalUrl } from "@/lib/url";
import { buildSocialMeta } from "@/lib/seo";

// Spanish homepage (/es). Tour cards come from the same saved homepage content as the
// English page (titles stay as listed by the booking partner); the rest is Spanish copy.
export const dynamic = "force-static";
export const revalidate = 86400;

const TITLE = "Paseos en Barco en Miami 2026: Bahía Vizcaína y Yates";
const DESCRIPTION = "Compara paseos en barco en Miami: crucero por la Bahía Vizcaína y las casas de famosos, crucero al atardecer y yate privado. Duración y precios actuales.";
const FACTS = ["Crucero por las mansiones de Millionaire's Row: unas 1,5 horas.", "Crucero al atardecer: unos 75 minutos.", "Los cruceros destacados salen de Bayside Marketplace, 401 Biscayne Blvd.", "Comentarios en inglés y español en los cruceros turísticos.", "Yate privado de 37 pies con champán: de 2 a 5 horas."];
const FAQ = [{"q": "¿Cuánto dura un paseo en barco en Miami?", "a": "El crucero turístico dura unas 1,5 horas y el crucero al atardecer, unos 75 minutos."}, {"q": "¿Desde dónde salen los barcos?", "a": "Los cruceros destacados salen de Bayside Marketplace, en el centro de Miami."}, {"q": "¿Hay comentarios en español?", "a": "Sí, los cruceros turísticos destacados ofrecen comentarios en inglés y español."}, {"q": "¿Esta web es la del operador?", "a": "No. Somos una guía independiente que compara cruceros."}];

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  ...buildSocialMeta({ title: TITLE, description: DESCRIPTION, path: "/es" }),
  alternates: { canonical: "/es", languages: { en: "/", es: "/es", "x-default": "/" } },
};

export default async function SpanishHomePage() {
  const content = await getHomeContent();
  const items: any[] = ((content as any).packages || []).filter((t: any) => t?.url);
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: "es",
    mainEntity: FAQ.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };

  return (
    <div lang="es" className="bg-white">
      <JsonLd data={faqJsonLd} />
      <section className="bg-miami-pearl">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-miami-navy">Guía independiente · Reserva online</p>
          <h1 className="mt-3 font-display text-3xl font-bold leading-tight text-miami-navy sm:text-4xl">Paseos en barco por la Bahía Vizcaína de Miami</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-miami-navy">Compara los paseos en barco en Miami: cruceros turísticos por la Bahía Vizcaína y las mansiones de Millionaire's Row, cruceros al atardecer y yates privados. Somos una guía independiente; la reserva se hace con nuestro socio GetYourGuide.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#opciones" className="inline-flex items-center rounded-full px-6 py-3 text-sm font-bold shadow btn btn-gold">Ver opciones y precios</a>
            <Link href="/" hrefLang="en" className="inline-flex items-center rounded-full border border-current px-6 py-3 text-sm font-semibold text-miami-navy">English version</Link>
          </div>
        </div>
      </section>

      <section id="opciones" className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <h2 className="font-display text-2xl font-bold text-miami-navy">Compara las opciones</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((t: any) => (
            <div key={t.id || t.title} className="flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm">
              {t.image ? (
                <div className="relative h-40 w-full">
                  <Image src={t.image} alt={t.imageAlt || t.title} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                </div>
              ) : null}
              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-display text-base font-bold leading-snug text-miami-navy">{t.title}</h3>
                {t.rating ? <p className="mt-1 text-sm text-miami-navy">★ {t.rating}{t.reviews ? ` (${Number(String(t.reviews).replace(/[^0-9]/g, "")).toLocaleString("es-ES")} opiniones)` : ""}</p> : null}
                <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-miami-navy">Precio desde</div>
                    <div className="font-display text-xl font-bold text-miami-navy">{t.price}</div>
                  </div>
                  <AffiliateLink href={normalizeExternalUrl(t.url)} placement="es-card" product={t.id} className="inline-flex items-center rounded-full px-4 py-2 text-sm font-bold shadow btn btn-gold">
                    Ver disponibilidad
                  </AffiliateLink>
                </div>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-miami-navy">Los precios los fija nuestro socio de reservas y pueden cambiar. Enlaces de afiliado: podemos recibir una comisión sin coste extra para ti.</p>
      </section>

      <section className="bg-miami-pearl">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
          <h2 className="font-display text-2xl font-bold text-miami-navy">Información práctica</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-base text-miami-navy">
            {FACTS.map((f) => <li key={f}>{f}</li>)}
          </ul>
          
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <h2 className="font-display text-2xl font-bold text-miami-navy">Preguntas frecuentes</h2>
        <div className="mt-4 divide-y divide-black/10">
          {FAQ.map((i) => (
            <div key={i.q} className="py-4">
              <h3 className="font-semibold text-miami-navy">{i.q}</h3>
              <p className="mt-1 text-base text-miami-navy">{i.a}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-sm text-miami-navy">
          Más guías (en inglés): <Link href="/blog" className="underline">blog</Link>.
        </p>
      </section>
    </div>
  );
}
