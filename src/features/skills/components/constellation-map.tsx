import type { LucideIcon } from "lucide-react";
import { skills, type SkillGroup } from "@/content";
import {
  CENTER_ID,
  LABEL_FONT_SIZE,
  layoutConstellation,
  type ConstellationHub,
  type ConstellationNode,
} from "@/lib/constellation";
import { skillIconMap } from "../icon-map";

const HUB_ICON = 22;

type Point = { x: number; y: number };
type Segment = { x1: number; y1: number; x2: number; y2: number };

function segment(a: Point, b: Point): Segment {
  return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
}

function Gradients() {
  return (
    <defs>
      <radialGradient id="node-glow">
        <stop offset="0%" style={{ stopColor: "var(--color-brand)", stopOpacity: 0.9 }} />
        <stop offset="100%" style={{ stopColor: "var(--color-brand)", stopOpacity: 0 }} />
      </radialGradient>
      <radialGradient id="node-glow-strong">
        <stop offset="0%" style={{ stopColor: "var(--color-brand-2)", stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: "var(--color-brand-2)", stopOpacity: 0 }} />
      </radialGradient>
      <linearGradient id="core-gradient" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" style={{ stopColor: "var(--color-brand)" }} />
        <stop offset="100%" style={{ stopColor: "var(--color-brand-2)" }} />
      </linearGradient>
    </defs>
  );
}

/** Glow (size and strength by rating; rating 5 pulses), ring, core and a haloed label. */
function SkillNode({ node }: { node: ConstellationNode }) {
  const top = node.rating === 5;
  return (
    <g>
      <circle
        cx={node.x}
        cy={node.y}
        r={node.r * 2.3}
        fill={top ? "url(#node-glow-strong)" : "url(#node-glow)"}
        opacity={0.15 + node.glow * 0.5}
        className={top ? "animate-pulse-glow origin-center [transform-box:fill-box]" : undefined}
      />
      <circle cx={node.x} cy={node.y} r={node.r} className="fill-surface stroke-brand" strokeWidth={node.rating >= 4 ? 2 : 1.25} />
      <circle cx={node.x} cy={node.y} r={Math.max(3, node.r * 0.42)} fill="url(#core-gradient)" opacity={0.5 + node.glow / 2} />
      <text
        x={node.labelX}
        y={node.labelY}
        textAnchor={node.anchor}
        fontSize={LABEL_FONT_SIZE}
        fontWeight="500"
        strokeWidth="4"
        paintOrder="stroke"
        className="fill-ink stroke-bg font-sans"
      >
        {node.label}
      </text>
    </g>
  );
}

/** Category label beside side hubs (pointing at the centre), above/below the top and bottom hubs. */
function hubLabelPosition(hub: ConstellationHub, center: Point) {
  const dx = center.x - hub.x;
  const dy = center.y - hub.y;
  const length = Math.hypot(dx, dy) || 1;
  if (Math.abs(dx / length) > 0.5) {
    return { x: hub.x + Math.sign(dx) * (hub.r + 14), y: hub.y + 4, anchor: dx > 0 ? "start" : "end" } as const;
  }
  return { x: hub.x, y: hub.y + Math.sign(dy) * (hub.r + 22) + 4, anchor: "middle" } as const;
}

function Cluster({
  hub,
  nodes,
  center,
  Icon,
}: {
  hub: ConstellationHub;
  nodes: ConstellationNode[];
  center: Point;
  Icon?: LucideIcon;
}) {
  const label = hubLabelPosition(hub, center);
  return (
    <g className="cluster">
      {nodes.map((node) => (
        <line
          key={`orbit-${node.id}`}
          {...segment(hub, node)}
          className="cluster-line stroke-line-strong"
          strokeOpacity="0.7"
          strokeWidth="1"
        />
      ))}
      {nodes.map((node) => (
        <SkillNode key={node.id} node={node} />
      ))}
      <circle cx={hub.x} cy={hub.y} r={hub.r + 8} className="fill-none stroke-line-strong" strokeDasharray="2 4" />
      <circle cx={hub.x} cy={hub.y} r={hub.r} className="fill-bg stroke-brand-2" strokeWidth="1.75" />
      {Icon ? (
        <Icon
          x={hub.x - HUB_ICON / 2}
          y={hub.y - HUB_ICON / 2}
          width={HUB_ICON}
          height={HUB_ICON}
          className="text-brand-2"
          strokeWidth={1.75}
        />
      ) : null}
      <text
        x={label.x}
        y={label.y}
        textAnchor={label.anchor}
        fontSize="11"
        letterSpacing="0.12em"
        strokeWidth="4"
        paintOrder="stroke"
        className="fill-muted stroke-bg font-mono uppercase"
      >
        {hub.label}
      </text>
    </g>
  );
}

function Core({ center, initials }: { center: Point; initials: string }) {
  return (
    <g>
      <circle cx={center.x} cy={center.y} r="64" fill="url(#node-glow)" opacity="0.45" />
      <circle cx={center.x} cy={center.y} r="40" className="fill-bg" stroke="url(#core-gradient)" strokeWidth="2.5" />
      <text
        x={center.x}
        y={center.y}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="18"
        fontWeight="700"
        letterSpacing="0.08em"
        className="fill-ink font-display"
      >
        {initials}
      </text>
    </g>
  );
}

/** Decorative, server-rendered orbit map of every skill. The skill cards are the accessible equivalent. */
export function ConstellationMap({ initials, groups = skills }: { initials: string; groups?: SkillGroup[] }) {
  const map = layoutConstellation(groups);
  const hubById = new Map(map.hubs.map((hub) => [hub.id, hub]));
  const pointOf = (id: string): Point | undefined => (id === CENTER_ID ? map.center : hubById.get(id));
  const iconOf = new Map(groups.map((group) => [group.id, skillIconMap[group.icon]]));
  const hubLinks = map.links.filter((link) => link.kind !== "orbit");

  return (
    <svg aria-hidden="true" viewBox={`0 0 ${map.width} ${map.height}`} className="constellation h-auto w-full max-w-full select-none">
      <Gradients />
      <ellipse
        cx={map.center.x}
        cy={map.center.y}
        rx={map.orbit.rx}
        ry={map.orbit.ry}
        className="fill-none stroke-line"
        strokeDasharray="2 6"
      />
      <circle cx={map.center.x} cy={map.center.y} r="130" className="fill-none stroke-line" />
      {hubLinks.map((link) => {
        const from = pointOf(link.from);
        const to = pointOf(link.to);
        if (!from || !to) return null;
        const ring = link.kind === "ring";
        return (
          <line
            key={`${link.from}-${link.to}`}
            {...segment(from, to)}
            className={ring ? "animate-flow stroke-line-strong" : "stroke-line-strong"}
            strokeWidth="1.25"
            strokeDasharray={ring ? "3 9" : undefined}
          />
        );
      })}
      {map.hubs.map((hub) => (
        <Cluster
          key={hub.id}
          hub={hub}
          nodes={map.nodes.filter((node) => node.groupId === hub.id)}
          center={map.center}
          Icon={iconOf.get(hub.id)}
        />
      ))}
      <Core center={map.center} initials={initials} />
    </svg>
  );
}
