// "In this guide" list of the post's sections (shown when a post has 3+ sections).
export default function PostToc({ items = [] }: { items?: { id: string; text: string }[] }) {
  if (!items || items.length < 3) return null;
  return (
    <nav aria-label="In this guide" className="not-prose my-6 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
      <p className="text-sm font-bold text-neutral-900">In this guide</p>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-neutral-800">
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} className="underline-offset-2 hover:underline">{i.text}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
