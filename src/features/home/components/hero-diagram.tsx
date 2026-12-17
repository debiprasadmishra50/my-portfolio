import type { Architecture, ArchitectureEdge, ArchitectureLane } from "@/content";

/** `order` runs across all lanes and staggers the draw-in animation. */
type Box = {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  order: number;
};
/** `key` is built from the lane's content (labels are unique within a lane). */
type LaneLayout = { key: string; title?: string; titleY: number; boxes: Box[] };
type Layout = {
  width: number;
  height: number;
  fontSize: number;
  lanes: LaneLayout[];
};

const WIDE = {
  width: 1000,
  nodeW: 158,
  nodeH: 56,
  minGap: 36,
  numberSpace: 34,
  titleSpace: 22,
  laneGap: 30,
  loopSpace: 30,
};

/** One row per lane on a shared column grid, so nodes in the same column line up across lanes. */
function wideLayout(architecture: Architecture): Layout {
  const columns = Math.max(...architecture.lanes.map((lane) => lane.nodes.length));
  const nodeW = Math.min(WIDE.nodeW, (WIDE.width - 4 - (columns - 1) * WIDE.minGap) / columns);
  const gap = (WIDE.width - 4 - columns * nodeW) / Math.max(columns - 1, 1);
  const hasTitles = architecture.lanes.some((lane) => lane.title);
  let top = 0;
  let order = 0;
  const lanes = architecture.lanes.map((lane, laneIndex) => {
    const titleY = top + 12;
    const y = top + (hasTitles ? WIDE.titleSpace : 0) + WIDE.numberSpace;
    const hasLoop = architecture.loops.some((loop) => loop.from[0] === laneIndex);
    top = y + WIDE.nodeH + (hasLoop ? WIDE.loopSpace : 0) + WIDE.laneGap;
    return {
      key: laneKey(lane),
      title: lane.title,
      titleY,
      boxes: lane.nodes.map((label, index) => ({
        label,
        x: 2 + index * (nodeW + gap),
        y,
        w: nodeW,
        h: WIDE.nodeH,
        order: order++,
      })),
    };
  });
  return {
    width: WIDE.width,
    height: top - WIDE.laneGap + 14,
    fontSize: columns > 5 ? 13 : 14,
    lanes,
  };
}

function laneKey(lane: ArchitectureLane): string {
  return `${lane.title ?? ""}:${lane.nodes.join("|")}`;
}

const centreX = (box: Box) => box.x + box.w / 2;
const bottom = (box: Box) => box.y + box.h;

function connector(from: Box, to: Box): string {
  const y = from.y + from.h / 2;
  return `M${from.x + from.w} ${y} H${to.x - 6}`;
}

/** Orthogonal route from the bottom of one box to the top of a box in a later lane. */
function linkPath(from: Box, to: Box): string {
  const turnY = bottom(from) + WIDE.laneGap / 2;
  return `M${centreX(from)} ${bottom(from)} V${turnY} H${centreX(to)} V${to.y - 6}`;
}

/** Back-edge under a lane: down from the later box, back along, up into the earlier one. */
function loopPath(from: Box, to: Box): string {
  const turnY = bottom(from) + WIDE.loopSpace - 8;
  return `M${centreX(from)} ${bottom(from)} V${turnY} H${centreX(to)} V${bottom(to) + 6}`;
}

function FlowPath({ d, arrowId }: { d: string; arrowId: string }) {
  return (
    <>
      <path d={d} className="stroke-line-strong" strokeWidth="1.5" fill="none" />
      <path
        d={d}
        className="animate-flow stroke-brand"
        strokeWidth="2"
        strokeDasharray="4 8"
        strokeLinecap="round"
        fill="none"
        markerEnd={`url(#${arrowId})`}
      />
    </>
  );
}

/** One numbered box: accent bar, status dot and label. `index` is the position within its lane. */
function NodeBox({ node, index, fontSize }: { node: Box; index: number; fontSize: number }) {
  return (
    <g className="animate-draw-in" style={{ animationDelay: `${node.order * 120}ms` }}>
      <text x={node.x} y={node.y - 9} className="fill-muted font-mono" fontSize={fontSize - 3} letterSpacing="0.12em">
        {String(index + 1).padStart(2, "0")}
      </text>
      <rect
        x={node.x}
        y={node.y}
        width={node.w}
        height={node.h}
        rx="8"
        className="fill-surface stroke-line-strong"
        strokeWidth="1.25"
      />
      <rect
        x={node.x}
        y={node.y}
        width="3"
        height={node.h}
        rx="1.5"
        className={index % 2 ? "fill-brand-2" : "fill-brand"}
      />
      <circle
        cx={node.x + node.w - 10}
        cy={node.y + 10}
        r="2.5"
        className="animate-pulse-glow origin-center fill-available [transform-box:fill-box]"
        style={{ animationDelay: `${node.order * 900}ms` }}
      />
      <text
        x={node.x + node.w / 2 + 1.5}
        y={node.y + node.h / 2}
        dominantBaseline="central"
        textAnchor="middle"
        className="fill-ink font-mono"
        fontSize={fontSize}
        fontWeight="500"
      >
        {node.label}
      </text>
    </g>
  );
}

function Diagram({
  layout,
  idPrefix,
  links,
  loops,
}: {
  layout: Layout;
  idPrefix: string;
  links: ArchitectureEdge[];
  loops: ArchitectureEdge[];
}) {
  const arrowId = `${idPrefix}-arrow`;
  const box = ([lane, node]: [number, number]) => layout.lanes[lane].boxes[node];
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      className="hidden h-auto w-full max-w-full overflow-visible lg:block"
    >
      <defs>
        <marker id={arrowId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" className="fill-brand-2" />
        </marker>
      </defs>
      {layout.lanes.map((lane) => (
        <g key={`flow-${lane.key}`}>
          {lane.boxes.slice(1).map((to, index) => (
            <FlowPath key={to.label} d={connector(lane.boxes[index], to)} arrowId={arrowId} />
          ))}
        </g>
      ))}
      {links.map((link) => (
        <FlowPath
          key={`link-${link.from.join("-")}-${link.to.join("-")}`}
          d={linkPath(box(link.from), box(link.to))}
          arrowId={arrowId}
        />
      ))}
      {loops.map((loop) => (
        <FlowPath
          key={`loop-${loop.from.join("-")}-${loop.to.join("-")}`}
          d={loopPath(box(loop.from), box(loop.to))}
          arrowId={arrowId}
        />
      ))}
      {layout.lanes.map((lane) => (
        <g key={lane.key}>
          {lane.title ? (
            <text x={2} y={lane.titleY} className="fill-brand font-mono uppercase" fontSize={11} letterSpacing="0.14em">
              {lane.title}
            </text>
          ) : null}
          {lane.boxes.map((node, index) => (
            <NodeBox key={node.label} node={node} index={index} fontSize={layout.fontSize} />
          ))}
        </g>
      ))}
    </svg>
  );
}

/** Below lg: a vertical stack of real HTML boxes, so labels keep a fixed, legible size and never overflow. */
function Stack({ labels }: { labels: string[] }) {
  return (
    <ol className="flex flex-col">
      {labels.map((label, index) => (
        <li
          key={label}
          className="animate-draw-in flex flex-col items-center"
          style={{ animationDelay: `${index * 120}ms` }}
        >
          {index > 0 && (
            <svg viewBox="0 0 12 28" className="h-7 w-3 overflow-visible">
              <path d="M6 0 V20" className="stroke-line-strong" strokeWidth="1.5" fill="none" />
              <path
                d="M6 0 V20"
                className="animate-flow stroke-brand"
                strokeWidth="2"
                strokeDasharray="4 8"
                strokeLinecap="round"
                fill="none"
              />
              <path d="M1.5 19 L6 27 L10.5 19 z" className="fill-brand-2" />
            </svg>
          )}
          <div className="relative flex w-full items-center gap-3 overflow-hidden rounded-lg border border-line-strong bg-surface py-3 pl-4 pr-3">
            <span className={`absolute inset-y-0 left-0 w-[3px] ${index % 2 ? "bg-brand-2" : "bg-brand"}`} />
            <span className="font-mono text-[0.6875rem] tracking-[0.12em] text-muted">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="min-w-0 flex-1 truncate text-center font-mono text-sm font-medium text-ink">{label}</span>
            <span
              className="animate-pulse-glow size-1.5 shrink-0 rounded-full bg-available"
              style={{ animationDelay: `${index * 900}ms` }}
            />
          </div>
        </li>
      ))}
    </ol>
  );
}

const nodeName = (architecture: Architecture, [lane, node]: [number, number]) => architecture.lanes[lane].nodes[node];

/** Cross-lane links and loop-backs as short text, e.g. "Vector DB → Retrieve". */
function edgeHints(architecture: Architecture): string[] {
  return [
    ...architecture.links.map((link) => `${nodeName(architecture, link.from)} → ${nodeName(architecture, link.to)}`),
    ...architecture.loops.map(
      (loop) => `${nodeName(architecture, loop.from)} → ${nodeName(architecture, loop.to)} (loops back)`,
    ),
  ];
}

/** The diagram in reading order, for the `role="img"` label. */
function describe(architecture: Architecture): string {
  const lanes = architecture.lanes.map((lane) => `${lane.title ? `${lane.title}: ` : ""}${lane.nodes.join(" to ")}`);
  const links = architecture.links.map(
    (link) => `${nodeName(architecture, link.from)} feeds ${nodeName(architecture, link.to)}`,
  );
  const loops = architecture.loops.map(
    (loop) => `${nodeName(architecture, loop.from)} loops back to ${nodeName(architecture, loop.to)}`,
  );
  return `${architecture.label} reference architecture. ${[...lanes, ...links, ...loops].join(". ")}.`;
}

/** Animated system-diagram motif: lanes of labelled boxes joined by flowing dashed connectors. */
export function HeroDiagram({ architecture }: { architecture: Architecture }) {
  const hints = edgeHints(architecture);
  const multiLane = architecture.lanes.length > 1;
  return (
    <div role="img" aria-label={describe(architecture)}>
      <Diagram
        layout={wideLayout(architecture)}
        idPrefix={`diagram-${architecture.id}`}
        links={architecture.links}
        loops={architecture.loops}
      />
      <div aria-hidden="true" className="lg:hidden">
        <div className={`mx-auto grid gap-8 ${multiLane ? "max-w-sm sm:max-w-2xl sm:grid-cols-2" : "max-w-sm"}`}>
          {architecture.lanes.map((lane) => (
            <div key={laneKey(lane)}>
              {lane.title ? <p className="eyebrow mb-3 text-center text-brand">{lane.title}</p> : null}
              <Stack labels={lane.nodes} />
            </div>
          ))}
        </div>
        {hints.length > 0 ? (
          <ul className="mx-auto mt-6 flex max-w-sm flex-col items-center gap-1 font-mono text-xs text-muted sm:max-w-2xl">
            {hints.map((hint) => (
              <li key={hint}>{hint}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
