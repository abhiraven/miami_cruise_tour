"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Checkbox, Field, Section, setPath } from "./FormFields";
import RichTextEditor from "./RichTextEditor";
import type { PrivacyContent } from "@/lib/privacy-content";

export interface PrivacyContentFormProps {
  initialContent: PrivacyContent;
}

function isContentEmpty(html: unknown) {
  return !String(html || "").replace(/<[^>]*>/g, "").trim();
}

export default function PrivacyContentForm({ initialContent }: PrivacyContentFormProps) {
  const router = useRouter();
  const [content, setContent] = useState<PrivacyContent>(initialContent);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function update(path: (string | number)[], value: unknown) {
    setContent((prev) => setPath(prev, path, value));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (isContentEmpty(content.policy)) {
      setError("Policy content can't be empty.");
      return;
    }

    setSaving(true);

    try {
      const res = await fetch("/api/admin/privacy", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Failed to save changes.");
        return;
      }
      setMessage("Saved! The Privacy Policy page is now updated.");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="sticky top-0 z-10 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 bg-miami-pearl/95 backdrop-blur border-b border-miami-mist flex items-center justify-between">
        <span className={`text-xs ${error ? "text-red-600" : "text-miami-navy/50"}`}>
          {error || message || "Edit any section below, then save."}
        </span>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center rounded-full bg-miami-navy px-6 py-2.5 text-sm font-bold text-white hover:bg-miami-gold hover:text-miami-navy transition disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save Changes"}
        </button>
      </div>

      <Section title="SEO" description="Page title and search-result description" defaultOpen>
        <Field label="Page Title" value={content.seo?.title} onChange={(v) => update(["seo", "title"], v)} />
        <Field
          label="Meta Description"
          value={content.seo?.description}
          onChange={(v) => update(["seo", "description"], v)}
          textarea
        />
        <Checkbox
          label="Hide this page from search engines (noindex, nofollow)"
          checked={content.seo?.noIndex}
          onChange={(v) => update(["seo", "noIndex"], v)}
          hint="Leave unchecked so Google can index and follow links on this page. Check it to keep it out of search results."
          confirmOnCheck="Hide this page from search engines? It will be set to noindex, nofollow."
          confirmOnUncheck="Make this page visible to search engines again? It will be set to index, follow."
        />
      </Section>

      <Section title="Header" description="Eyebrow, headline, subtitle, and effective date at the top of the page" defaultOpen>
        <Field label="Eyebrow" value={content.hero?.eyebrow} onChange={(v) => update(["hero", "eyebrow"], v)} />
        <Field label="Headline" value={content.hero?.title} onChange={(v) => update(["hero", "title"], v)} />
        <Field
          label="Subtitle"
          value={content.hero?.subtitle}
          onChange={(v) => update(["hero", "subtitle"], v)}
          textarea
        />
        <Field
          label="Effective Date"
          value={content.effectiveDate}
          onChange={(v) => update(["effectiveDate"], v)}
          hint="Shown as plain text — update this yourself whenever you publish a change."
        />
        <Field
          label="Intro Paragraph"
          value={content.intro}
          onChange={(v) => update(["intro"], v)}
          textarea
        />
      </Section>

      {/* Not wrapped in <Section>: Section (FormFields.tsx) renders a
          <details> with overflow-hidden for its collapse animation, and an
          overflow-hidden ancestor silently breaks position: sticky on
          anything inside it -- which is exactly why the toolbar wouldn't
          stick here even though it's the same RichTextEditor the (non-
          collapsible) Blog form uses successfully. Plain always-open block
          instead, styled to match the Section cards around it. */}
      <div className="rounded-2xl border border-miami-mist bg-white px-5 py-5 flex flex-col gap-4">
        <div>
          <h2 className="font-display text-base font-bold text-miami-navy">Policy</h2>
          <p className="mt-0.5 text-xs text-miami-navy/50">
            The full body of the policy — use headings to break it into sections, same editor as blog posts.
          </p>
        </div>
        <RichTextEditor
          value={content.policy}
          onChange={(html) => update(["policy"], html)}
          uploadType="privacy"
        />
      </div>
    </form>
  );
}
