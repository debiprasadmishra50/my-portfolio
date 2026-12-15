import type { Rating, SkillGroup } from "@/content";

export type ConstellationNode = {
  id: string;
  groupId: string;
  label: string;
  rating: Rating;
  x: number;
  y: number;
  r: number;
  glow: number;
  labelX: number;
  labelY: number;
  anchor: "start" | "middle" | "end";
};
export type ConstellationHub = { id: string; label: string; x: number; y: number; r: number };
export type ConstellationLink = { from: string; to: string; kind: "spoke" | "orbit" | "ring" };
export type Constellation = {
  width: number;
  height: number;
  center: { x: number; y: number };
  /** Ellipse the hubs sit on. */
  orbit: { rx: number; ry: number };
  hubs: ConstellationHub[];
  nodes: ConstellationNode[];
  links: ConstellationLink[];
};

export const CENTER_ID = "center";
export const LABEL_FONT_SIZE = 13;
/** Average glyph advance used to size label boxes (Inter at LABEL_FONT_SIZE is ~0.53 em). */
const CHAR_WIDTH = LABEL_FONT_SIZE * 0.56;
const WIDTH = 1200;
const HEIGHT = 900;
const CENTER = { x: WIDTH / 2, y: HEIGHT / 2 };
const ELLIPSE = { rx: 340, ry: 280 };
const HUB_RADIUS = 28;
const LABEL_GAP = 8;
const EDGE_PADDING = 8;
const MAX_SPREAD = (200 * Math.PI) / 180;
const MAX_STEP = (52 * Math.PI) / 180;

export function nodeRadius(rating: Rating): number {
  return 7 + 3 * rating;
}

export function labelWidth(label: string): number {
  return Math.ceil(label.length * CHAR_WIDTH);
}

/** Label box (x, y = top-left) for a node, used to keep labels inside the drawing. */
export function labelBox(node: Pick<ConstellationNode, "label" | "labelX" | "labelY" | "anchor">) {
  const width = labelWidth(node.label);
  const x = node.anchor === "start" ? node.labelX : node.anchor === "end" ? node.labelX - width : node.labelX - width / 2;
  return { x, y: node.labelY - LABEL_FONT_SIZE, width, height: LABEL_FONT_SIZE + 4 };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

function placeLabel(x: number, y: number, r: number, angle: number, label: string) {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  let anchor: ConstellationNode["anchor"] = "middle";
  let labelX = x;
  let labelY = dy > 0 ? y + r + LABEL_FONT_SIZE + 4 : y - r - 6;
  if (dx > 0.4) {
    anchor = "start";
    labelX = x + r + LABEL_GAP;
    labelY = y + LABEL_FONT_SIZE / 3;
  } else if (dx < -0.4) {
    anchor = "end";
    labelX = x - r - LABEL_GAP;
    labelY = y + LABEL_FONT_SIZE / 3;
  }
  const width = labelWidth(label);
  const left = anchor === "start" ? 0 : anchor === "end" ? width : width / 2;
  labelX = clamp(labelX, EDGE_PADDING + left, WIDTH - EDGE_PADDING - (width - left));
  labelY = clamp(labelY, EDGE_PADDING + LABEL_FONT_SIZE, HEIGHT - EDGE_PADDING - 4);
  return { anchor, labelX: round(labelX), labelY: round(labelY) };
}

/**
 * Lays out skill groups as clusters on an ellipse around a centre node.
 * Pure and deterministic: same groups in, same coordinates out.
 */
export function layoutConstellation(groups: SkillGroup[]): Constellation {
  const hubs: ConstellationHub[] = [];
  const nodes: ConstellationNode[] = [];
  const links: ConstellationLink[] = [];

  // Start one step counter-clockwise of the top so the first group sits top-left and the second at the top.
  const groupStep = (2 * Math.PI) / Math.max(groups.length, 1);
  const startAngle = -Math.PI / 2 - groupStep;

  groups.forEach((group, groupIndex) => {
    const hubAngle = startAngle + groupIndex * groupStep;
    const hubX = CENTER.x + ELLIPSE.rx * Math.cos(hubAngle);
    const hubY = CENTER.y + ELLIPSE.ry * Math.sin(hubAngle);
    hubs.push({ id: group.id, label: group.category, x: round(hubX), y: round(hubY), r: HUB_RADIUS });
    links.push({ from: CENTER_ID, to: group.id, kind: "spoke" });

    const outward = Math.atan2(hubY - CENTER.y, hubX - CENTER.x);
    const count = group.skills.length;
    const orbit = 56 + 5 * count;
    const step = count > 1 ? Math.min(MAX_SPREAD / (count - 1), MAX_STEP) : 0;

    group.skills.forEach((skill, skillIndex) => {
      const angle = outward + (skillIndex - (count - 1) / 2) * step;
      const r = nodeRadius(skill.rating);
      const x = hubX + orbit * Math.cos(angle);
      const y = hubY + orbit * Math.sin(angle);
      const id = `${group.id}-${skillIndex}`;
      nodes.push({
        id,
        groupId: group.id,
        label: skill.label,
        rating: skill.rating,
        x: round(x),
        y: round(y),
        r,
        glow: skill.rating / 5,
        ...placeLabel(x, y, r, angle, skill.label),
      });
      links.push({ from: group.id, to: id, kind: "orbit" });
    });
  });

  if (groups.length > 1) {
    groups.forEach((group, index) => {
      const next = groups[(index + 1) % groups.length];
      if (groups.length === 2 && index === 1) return;
      links.push({ from: group.id, to: next.id, kind: "ring" });
    });
  }

  return { width: WIDTH, height: HEIGHT, center: CENTER, orbit: ELLIPSE, hubs, nodes, links };
}
