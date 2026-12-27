import { AUTHOR } from "@/lib/author";

// Author box at the end of every post.
export default function AuthorBox() {
  const initials = AUTHOR.name.split(" ").map((p: string) => p[0]).join("").slice(0, 2);
  return (
    <aside aria-label="About the author" className="not-prose mt-10 flex gap-4 rounded-2xl border border-neutral-200 bg-white p-5">
      <div aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-sm font-bold text-white">{initials}</div>
      <div>
        <p className="text-sm font-bold text-neutral-900">
          Written by <a href={AUTHOR.path} rel="author" className="underline underline-offset-2">{AUTHOR.name}</a>
        </p>
        <p className="mt-1 text-sm leading-relaxed text-neutral-700">{AUTHOR.bio}</p>
      </div>
    </aside>
  );
}
