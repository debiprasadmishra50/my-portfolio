const MAX = 5;
const SIZE = 24;
const STAR = "M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z";
const POSITIONS = [0, 1, 2, 3, 4] as const;

const FILLED = "fill-brand-2 stroke-brand-2";
const EMPTY = "fill-none stroke-line-strong";

function Star({ position, className }: { position: number; className: string }) {
  return (
    <path
      d={STAR}
      transform={`translate(${position * SIZE} 0)`}
      strokeWidth="1.75"
      strokeLinejoin="round"
      className={className}
    />
  );
}

/** Five stars (half steps allowed) as one small SVG, announced as one image: "3.5 out of 5, Proficient". */
export function StarRating({ rating, label }: { rating: number; label: string }) {
  return (
    <svg
      role="img"
      aria-label={`${rating} out of ${MAX}, ${label}`}
      viewBox={`0 0 ${SIZE * MAX} ${SIZE}`}
      className="h-3.5 w-[4.375rem] shrink-0"
    >
      {POSITIONS.map((position) => {
        if (position + 1 <= rating) return <Star key={position} position={position} className={FILLED} />;
        if (position < rating) {
          // Half star: empty outline, plus the filled star clipped to its left half by a nested viewport.
          return (
            <g key={position}>
              <Star position={position} className={EMPTY} />
              <svg x={position * SIZE} width={SIZE / 2} height={SIZE} viewBox={`0 0 ${SIZE / 2} ${SIZE}`} overflow="hidden">
                <Star position={0} className={FILLED} />
              </svg>
            </g>
          );
        }
        return <Star key={position} position={position} className={EMPTY} />;
      })}
    </svg>
  );
}
