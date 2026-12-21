import type { ReactNode } from "react";

/** One small line drawing per category id; unknown ids get the generic node pattern. */
const motifs: Record<string, ReactNode> = {
  architecture: (
    <>
      <rect x="10" y="44" width="40" height="22" rx="3" />
      <rect x="60" y="44" width="40" height="22" rx="3" />
      <rect x="110" y="44" width="40" height="22" rx="3" />
      <rect x="35" y="10" width="90" height="20" rx="3" />
      <path d="M80 30v6M30 36h100M30 36v8M80 36v8M130 36v8" />
    </>
  ),
  ai: (
    <>
      <circle cx="20" cy="20" r="5" />
      <circle cx="20" cy="56" r="5" />
      <circle cx="80" cy="12" r="5" />
      <circle cx="80" cy="38" r="5" />
      <circle cx="80" cy="64" r="5" />
      <circle cx="140" cy="38" r="7" />
      <path d="M25 20l50-8M25 20l50 18M25 20l50 44M25 56l50-44M25 56l50-18M25 56l50 8M85 12l48 24M85 38h48M85 64l48-24" />
    </>
  ),
  web3: (
    <>
      <rect x="8" y="24" width="30" height="30" rx="4" />
      <rect x="65" y="24" width="30" height="30" rx="4" />
      <rect x="122" y="24" width="30" height="30" rx="4" />
      <path d="M38 39h27M95 39h27M16 33h14M73 33h14M130 33h14" />
    </>
  ),
  product: (
    <>
      <rect x="10" y="10" width="92" height="58" rx="4" />
      <path d="M10 22h92M18 34h40M18 44h60M18 54h30" />
      <rect x="116" y="18" width="34" height="56" rx="6" />
      <path d="M128 66h10" />
    </>
  ),
  cloud: (
    <>
      <path d="M48 42a16 16 0 0 1 30-8 13 13 0 0 1 24 6 11 11 0 0 1-2 22H50a10 10 0 0 1-2-20z" />
      <path d="M20 70h120M40 62v8M80 62v8M120 62v8" />
      <circle cx="20" cy="70" r="3" />
      <circle cx="140" cy="70" r="3" />
    </>
  ),
  career: (
    <>
      <path d="M10 70h30V52h30V34h30V16h30" />
      <path d="M124 10l6 6-6 6" />
      <circle cx="25" cy="62" r="4" />
    </>
  ),
};

const fallback = (
  <>
    <circle cx="30" cy="40" r="8" />
    <circle cx="80" cy="40" r="8" />
    <circle cx="130" cy="40" r="8" />
    <path d="M38 40h34M88 40h34" />
  </>
);

/** Decorative line drawing for a category heading, coloured from the brand tokens. */
export function CategoryMotif({ id, className = "" }: { id: string; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 160 80"
      fill="none"
      stroke={`url(#motif-${id})`}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <defs>
        <linearGradient id={`motif-${id}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="160" y2="80">
          <stop offset="0%" stopColor="var(--color-brand)" />
          <stop offset="100%" stopColor="var(--color-brand-2)" />
        </linearGradient>
      </defs>
      {motifs[id] ?? fallback}
    </svg>
  );
}
