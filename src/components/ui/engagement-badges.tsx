/** Engagement types (Full-time, Contract, …) as a labelled list of filled brand chips. */
export function EngagementBadges({ engagements, className = "" }: { engagements: readonly string[]; className?: string }) {
  return (
    <ul aria-label="Engagement types" className={`flex flex-wrap gap-2 ${className}`}>
      {engagements.map((engagement) => (
        <li
          key={engagement}
          className="inline-flex items-center rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand sm:text-sm"
        >
          {engagement}
        </li>
      ))}
    </ul>
  );
}
