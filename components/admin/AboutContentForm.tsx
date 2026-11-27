"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Checkbox, Field, Repeater, Section, setPath } from "./FormFields";
import RichTextEditor from "./RichTextEditor";
import type { AboutContent } from "@/lib/about-content";

export interface AboutContentFormProps {
  initialContent: AboutContent;
}

function isContentEmpty(html: unknown) {
  return !String(html || "").replace(/<[^>]*>/g, "").trim();
}

export default function AboutContentForm({ initialContent }: AboutContentFormProps) {
  const router = useRouter();
  const [content, setContent] = useState<AboutContent>(initialContent);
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

    if (isContentEmpty(content.story)) {
      setError("Story content can't be empty.");
      return;
    }

    setSaving(true);

    try {
      const res = await fetch("/api/admin/about", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Failed to save changes.");
        return;
      }
      setMessage("Saved! The About page is now updated.");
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

      <Section title="Header" description="Eyebrow, headline, and subtitle at the top of the page" defaultOpen>
        <Field label="Eyebrow" value={content.hero?.eyebrow} onChange={(v) => update(["hero", "eyebrow"], v)} />
        <Field label="Headline" value={content.hero?.title} onChange={(v) => update(["hero", "title"], v)} />
        <Field
          label="Subtitle"
          value={content.hero?.subtitle}
          onChange={(v) => update(["hero", "subtitle"], v)}
          textarea
        />
      </Section>

      <Section title="Photos" description="Photos shown on the About page" defaultOpen>
        <Repeater
          items={content.images}
          onChange={(v) => update(["images"], v)}
          fields={[
            { key: "src", label: "Photo", type: "image", uploadType: "about" },
            { key: "alt", label: "Alt Text (for accessibility & SEO)" },
          ]}
          addLabel="+ Add Photo"
        />
      </Section>

      {/* Not wrapped in <Section>: Section (FormFields.tsx) renders a
          <details> with overflow-hidden for its collapse animation, and an
          overflow-hidden ancestor silently breaks position: sticky on
          anything inside it -- which is why the toolbar wouldn't stick if
          this were nested the same way the old "Sections" repeater was.
          Plain always-open block instead, styled to match the Section
          cards around it (same pattern as the Privacy Policy editor). */}
      <div className="rounded-2xl border border-miami-mist bg-white px-5 py-5 flex flex-col gap-4">
        <div>
          <h2 className="font-display text-base font-bold text-miami-navy">Story</h2>
          <p className="mt-0.5 text-xs text-miami-navy/50">
            The written story on the About page — use headings to break it into sections, same editor as blog posts.
          </p>
        </div>
        <RichTextEditor
          value={content.story}
          onChange={(html) => update(["story"], html)}
          uploadType="about"
        />
      </div>
    </form>
  );
}
