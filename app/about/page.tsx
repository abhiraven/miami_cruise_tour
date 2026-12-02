import { buildSocialMeta, pageAlternates, breadcrumbJsonLd, stripHtml } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import Image from "next/image";
import type { Metadata } from "next";
import { getAboutContent } from "@/lib/about-content";

export const dynamic = "force-static";
export const revalidate = 86400; // admin saves purge instantly; this is only a daily safety refresh

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getAboutContent();
  return {
    title: seo.title,
    description: seo.description,
    ...buildSocialMeta({ title: seo.title, description: seo.description, path: "/about" }),
    alternates: pageAlternates("/about"),
    robots: seo.noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export default async function AboutPage() {
  const { hero, images, story } = await getAboutContent();

  return (
    <div className="bg-white">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <span className="eyebrow">{hero.eyebrow}</span>
        <h1 className="mt-4 font-display text-4xl font-bold text-miami-navy">{hero.title}</h1>
        <p className="mt-2 text-miami-gray max-w-2xl">{hero.subtitle}</p>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {images
            .filter((image) => image.src)
            .map((image, i) => (
              <div key={i} className="relative h-56 w-full rounded-2xl overflow-hidden bg-miami-ivory">
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(min-width: 640px) 33vw, 100vw"
                  priority={i === 0}
                  className="object-cover"
                />
              </div>
            ))}
        </div>

        <div
          className="prose prose-neutral mt-10 max-w-4xl prose-headings:font-display prose-headings:text-miami-navy prose-a:text-miami-navy prose-a:underline prose-strong:text-miami-navy"
          dangerouslySetInnerHTML={{ __html: story }}
        />
      </section>
    </div>
  );
}
