import { authorSchema, AUTHOR } from "@/lib/author";
import { addHeadingIds, extractFaq, faqSchema } from "@/lib/post-extras";
import PostToc from "@/components/PostToc";
import AuthorBox from "@/components/AuthorBox";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { sql, ensureSchema } from "@/lib/db";
import { sanitizePostContent } from "@/lib/sanitize-post-content";
import { getPostCoverImage } from "@/lib/images";
import type { Post } from "@/lib/posts";
import JsonLd from "@/components/JsonLd";
import BlogBookCta from "@/components/BlogBookCta";
import { getHomeContent } from "@/lib/home-content";
import { markAffiliateLinks } from "@/lib/post-content";
import { buildSocialMeta, pageAlternates, breadcrumbJsonLd, stripHtml, SITE_URL, SITE_NAME } from "@/lib/seo";

export const dynamic = "force-static";
export const revalidate = 86400; // admin saves purge instantly; this is only a daily safety refresh

async function getPost(slug: string): Promise<Post | null> {
  try {
    await ensureSchema();
    const rows = await sql`SELECT * FROM posts WHERE slug = ${slug} AND published = 1`;
    return (rows[0] as unknown as Post) || null;
  } catch (err) {
    console.error("[BlogPostPage] failed to load post:", err);
    return null;
  }
}

async function getRelatedPosts(slug: string): Promise<Post[]> {
  try {
    await ensureSchema();
    const rows = await sql`
      SELECT title, slug, excerpt, cover_color, cover_image, cover_image_alt, category, created_at
      FROM posts WHERE published = 1 AND slug != ${slug}
      ORDER BY created_at DESC
      LIMIT 6
    `;
    return rows as unknown as Post[];
  } catch (err) {
    console.error("[BlogPostPage] failed to load related posts:", err);
    return [];
  }
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const post = await getPost(params.slug);
  if (!post) return { title: "Post Not Found | Miami Cruise & Boat Tour" };
  const title = post.seo_title || `${post.title} | Miami Cruise & Boat Tour`;
  const description = post.meta_description || post.excerpt || undefined;
  return {
    title,
    description,
    ...buildSocialMeta({
      title,
      description,
      path: `/blog/${post.slug}`,
      type: "article",
      image: post.cover_image ? { url: post.cover_image, alt: post.cover_image_alt || post.title } : undefined,
    }),
    alternates: pageAlternates(`/blog/${post.slug}`),
    robots: post.noindex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const [post, relatedPosts] = await Promise.all([
    getPost(params.slug),
    getRelatedPosts(params.slug),
  ]);
  if (!post) notFound();
  const { packages } = await getHomeContent();
  const url = `${SITE_URL}/blog/${post.slug}`;
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.meta_description || post.excerpt || stripHtml(post.content).slice(0, 160),
    mainEntityOfPage: url,
    image: [post.cover_image || getPostCoverImage(post)],
    datePublished: new Date(post.created_at).toISOString(),
    dateModified: new Date(post.updated_at || post.created_at).toISOString(),
    author: authorSchema(),
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL, logo: { "@type": "ImageObject", url: `${SITE_URL}/og-default.jpg` } },
  };
  const { html: bodyHtml, toc } = addHeadingIds(markAffiliateLinks(sanitizePostContent(post.content)));
  const faq = extractFaq(bodyHtml);
  const h2s = Array.from(bodyHtml.matchAll(/<h2[\s>]/gi));
  const cut = h2s.length >= 2 ? h2s[1].index ?? -1 : -1;
  const bodyStart = cut > 0 ? bodyHtml.slice(0, cut) : bodyHtml;
  const bodyRest = cut > 0 ? bodyHtml.slice(cut) : "";

  return (
    <div className="bg-white">
      <JsonLd data={[articleSchema, ...(faq.length >= 2 ? [faqSchema(faq)] : []), breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: post.title, path: `/blog/${post.slug}` }])]} />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <Link href="/blog" className="text-sm font-semibold text-miami-navy hover:text-miami-gold">
          ← Back to all articles
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_320px] lg:items-start lg:gap-10">
          <article className="max-w-3xl">
            <div className="relative h-48 w-full overflow-hidden rounded-2xl sm:h-64">
              <Image
                src={getPostCoverImage(post)}
                alt={post.cover_image_alt || post.title}
                fill
                sizes="(min-width: 1024px) 768px, 100vw"
                priority
                className="object-cover"
              />
            </div>

            <div className="mt-6 text-xs font-semibold uppercase tracking-wide text-miami-gold">
              {post.category || "Cruise Tips"}
            </div>
            <h1 className="mt-2 font-display text-3xl font-bold text-miami-navy sm:text-4xl">{post.title}</h1>
            <div className="mt-2 text-sm text-miami-gray">
              By {AUTHOR.name} · Independent booking guide ·{" "}
              {new Date(post.created_at).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })} {post.updated_at && new Date(post.updated_at).getTime() - new Date(post.created_at).getTime() > 86400000
              ? ` · Updated ${new Date(post.updated_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`
              : null}
            </div>

            <PostToc items={toc} />
            <div className="prose prose-neutral max-w-none prose-headings:font-display prose-headings:text-miami-navy prose-a:text-miami-navy prose-a:underline prose-strong:text-miami-navy mt-8" dangerouslySetInnerHTML={{ __html: bodyStart }} />
            {bodyRest && <BlogBookCta tours={packages} placement="blog-inline" />}
            {bodyRest && <div className="prose prose-neutral max-w-none prose-headings:font-display prose-headings:text-miami-navy prose-a:text-miami-navy prose-a:underline prose-strong:text-miami-navy" dangerouslySetInnerHTML={{ __html: bodyRest }} />}
            <BlogBookCta tours={packages} placement="blog-end" title="Ready to book? Compare current options" />

            <div className="mt-12 rounded-2xl bg-miami-navy p-8 text-center text-white">
              <h2 className="font-display text-xl font-bold">Got what you needed? Compare Miami boat tours.</h2>
              <Link href="/#tickets" className="btn btn-gold mt-4">
                Reserve Your Table Now →
              </Link>
            </div>
          <AuthorBox />
          </article>

          {relatedPosts.length > 0 && (
            <aside className="lg:sticky lg:top-24">
              <h2 className="font-display text-lg font-bold text-miami-navy">Related Articles</h2>
              <div className="mt-4 flex flex-col gap-4">
                {relatedPosts.map((related) => (
                  <Link
                    key={related.slug}
                    href={`/blog/${related.slug}`}
                    className="flex gap-3 rounded-2xl border border-miami-mist bg-white p-3 transition-shadow hover:shadow-lg"
                  >
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl">
                      <Image
                        src={getPostCoverImage(related)}
                        alt={related.cover_image_alt || related.title}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <h3 className="font-display text-sm font-bold leading-snug text-miami-navy">
                        {related.title}
                      </h3>
                      <div className="mt-1 text-xs text-miami-gray">
                        {new Date(related.created_at).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
