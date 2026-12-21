import type { GlossaryEntry } from "@/content";

/** Jargon on the page, explained in a definition list; renders nothing when the service has none. */
export function Glossary({ entries }: { entries: readonly GlossaryEntry[] }) {
  if (entries.length === 0) return null;
  return (
    <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
      {entries.map((entry) => (
        <div key={entry.term} className="border-l-2 border-brand-2/60 pl-4">
          <dt className="font-semibold text-ink">{entry.term}</dt>
          <dd className="mt-1 text-sm text-muted">{entry.meaning}</dd>
        </div>
      ))}
    </dl>
  );
}
