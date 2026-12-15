type Box = { label: string; x: number; y: number; w: number; h: number };
type Layout = { width: number; height: number; boxes: Box[]; fontSize: number };

const WIDE = { width: 1000, nodeW: 158, nodeH: 56, top: 34 };
const COMPACT = { width: 340, nodeW: 100, nodeH: 42, perRow: 3, rowGap: 56, top: 26 };

function wideLayout(labels: string[]): Layout {
  const gap = (WIDE.width - 4 - labels.length * WIDE.nodeW) / Math.max(labels.length - 1, 1);
  return {
    width: WIDE.width,
    height: WIDE.top + WIDE.nodeH + 14,
    fontSize: 14,
    boxes: labels.map((label, index) => ({
      label,
      x: 2 + index * (WIDE.nodeW + gap),
      y: WIDE.top,
      w: WIDE.nodeW,
      h: WIDE.nodeH,
    })),
  };
}

/** Snake layout for phones: rows of three, every other row right-to-left, so text stays legible. */
function compactLayout(labels: string[]): Layout {
  const gap = (COMPACT.width - 4 - COMPACT.perRow * COMPACT.nodeW) / (COMPACT.perRow - 1);
  const rows = Math.ceil(labels.length / COMPACT.perRow);
  return {
    width: COMPACT.width,
    height: COMPACT.top + rows * COMPACT.nodeH + (rows - 1) * COMPACT.rowGap + 10,
    fontSize: 11.5,
    boxes: labels.map((label, index) => {
      const row = Math.floor(index / COMPACT.perRow);
      const inRow = index % COMPACT.perRow;
      const column = row % 2 === 0 ? inRow : COMPACT.perRow - 1 - inRow;
      return {
        label,
        x: 2 + column * (COMPACT.nodeW + gap),
        y: COMPACT.top + row * (COMPACT.nodeH + COMPACT.rowGap),
        w: COMPACT.nodeW,
        h: COMPACT.nodeH,
      };
    }),
  };
}

function connector(from: Box, to: Box): string {
  if (from.y === to.y) {
    const forward = to.x > from.x;
    const y = from.y + from.h / 2;
    return forward ? `M${from.x + from.w} ${y} H${to.x - 6}` : `M${from.x} ${y} H${to.x + to.w + 6}`;
  }
  const x = from.x + from.w / 2;
  return `M${x} ${from.y + from.h} V${to.y - 6}`;
}

function Diagram({ layout, idPrefix, className }: { layout: Layout; idPrefix: string; className: string }) {
  const arrowId = `${idPrefix}-arrow`;
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      className={`h-auto w-full max-w-full overflow-visible ${className}`}
    >
      <defs>
        <marker id={arrowId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" className="fill-brand-2" />
        </marker>
      </defs>
      {layout.boxes.slice(1).map((box, index) => (
        <g key={`link-${box.label}`}>
          <path d={connector(layout.boxes[index], box)} className="stroke-line-strong" strokeWidth="1.5" fill="none" />
          <path
            d={connector(layout.boxes[index], box)}
            className="animate-flow stroke-brand"
            strokeWidth="2"
            strokeDasharray="4 8"
            strokeLinecap="round"
            fill="none"
            markerEnd={`url(#${arrowId})`}
          />
        </g>
      ))}
      {layout.boxes.map((box, index) => (
        <g key={box.label} className="animate-draw-in" style={{ animationDelay: `${index * 120}ms` }}>
          <text x={box.x} y={box.y - 9} className="fill-muted font-mono" fontSize={layout.fontSize - 3} letterSpacing="0.12em">
            {String(index + 1).padStart(2, "0")}
          </text>
          <rect
            x={box.x}
            y={box.y}
            width={box.w}
            height={box.h}
            rx="8"
            className="fill-surface stroke-line-strong"
            strokeWidth="1.25"
          />
          <rect x={box.x} y={box.y} width="3" height={box.h} rx="1.5" className={index % 2 ? "fill-brand-2" : "fill-brand"} />
          <circle
            cx={box.x + box.w - 10}
            cy={box.y + 10}
            r="2.5"
            className="animate-pulse-glow origin-center fill-brand [transform-box:fill-box]"
            style={{ animationDelay: `${index * 900}ms` }}
          />
          <text
            x={box.x + box.w / 2 + 1.5}
            y={box.y + box.h / 2}
            dominantBaseline="central"
            textAnchor="middle"
            className="fill-ink font-mono"
            fontSize={layout.fontSize}
            fontWeight="500"
          >
            {box.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** Animated system-diagram motif: labelled boxes joined by flowing dashed connectors. */
export function HeroDiagram({ labels }: { labels: string[] }) {
  return (
    <div role="img" aria-label={`System diagram: ${labels.join(" to ")}`}>
      <Diagram layout={wideLayout(labels)} idPrefix="diagram-wide" className="hidden sm:block" />
      <Diagram layout={compactLayout(labels)} idPrefix="diagram-compact" className="sm:hidden" />
    </div>
  );
}
