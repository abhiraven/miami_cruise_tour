// Blog post content helper functions

export function looksLikeHtml(content: string | null | undefined): boolean {
  return /<\/?(p|h1|h2|h3|h4|ul|ol|li|blockquote|strong|em|a|img|br|hr|table|thead|tbody|tr|td|th)[\s>]/i.test(
    String(content || "")
  );
}

function escapeHtml(text: string): string {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function inlineMarkdownToHtml(text: string): string {
  return escapeHtml(text).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}

export function legacyTextToHtml(content: string | null | undefined): string {
  const blocks = String(content || "")
    .split("\n\n")
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks
    .map((block) => {
      if (block.startsWith("## ")) {
        return `<h2>${inlineMarkdownToHtml(block.replace(/^##\s+/, ""))}</h2>`;
      }
      return `<p>${inlineMarkdownToHtml(block)}</p>`;
    })
    .join("\n");
}

export function contentToHtml(content: string | null | undefined): string {
  if (!content) return "";
  return looksLikeHtml(content) ? content : legacyTextToHtml(content);
}

// Outbound partner links in editor content: mark as sponsored, open safely.
export function markAffiliateLinks(html: string | null | undefined): string {
  return String(html || "")
    // Links typed without https:// (e.g. "www.google.com") resolve as /blog/www.google.com and 404.
    .replace(/href=("|')(www\.[^"']+)\1/gi, "href=$1https://$2$1").replace(
    /<a\s+([^>]*?)href=("|')(https?:\/\/[^"']+)\2([^>]*)>/gi,
    (m: string, pre: string, q: string, href: string, post: string) => {
      if (/miamicruisetour\.com/i.test(href)) return m;
      if (/rel=/i.test(pre + post)) return m;
      const partner = /getyourguide|tiqets|viator|civitatis/i.test(href);
      return `<a ${pre}href=${q}${href}${q}${post} target="_blank" rel="noopener noreferrer${partner ? " sponsored" : ""}">`;
    }
  );
}
