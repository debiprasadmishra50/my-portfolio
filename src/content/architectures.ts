import { z } from "zod";
import { projects } from "./projects";

/** A node position: `[laneIndex, nodeIndex]`. */
const nodeRefSchema = z.tuple([z.number().int().min(0), z.number().int().min(0)]);

const edgeSchema = z.object({ from: nodeRefSchema, to: nodeRefSchema });

const laneSchema = z.object({
  /** Shown above the lane when an architecture has more than one, e.g. "Ingest". */
  title: z.string().min(1).optional(),
  nodes: z
    .array(z.string().min(1))
    .min(2)
    .max(6)
    .refine((nodes) => new Set(nodes).size === nodes.length, {
      message: "Node labels must be unique within a lane",
    }),
});

export const architectureSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    /** Tab label. */
    label: z.string().min(1),
    caption: z.string().min(1),
    /** A project in `projects` that runs this architecture; the panel links to its section. */
    projectSlug: z.string().min(1).optional(),
    lanes: z.array(laneSchema).min(1).max(3),
    /** Edges between lanes, e.g. RAG's Vector DB → Retrieve. */
    links: z.array(edgeSchema).default([]),
    /** Back-edges within one lane, from a later node to an earlier one (an agent's tool loop). */
    loops: z.array(edgeSchema).default([]),
  })
  .superRefine((architecture, ctx) => {
    const resolves = ([lane, node]: [number, number]) => node < (architecture.lanes[lane]?.nodes.length ?? 0);
    architecture.links.forEach((link, index) => {
      if (!resolves(link.from) || !resolves(link.to)) {
        ctx.addIssue({
          code: "custom",
          path: ["links", index],
          message: "Link points at a node that does not exist",
        });
      }
    });
    architecture.loops.forEach((loop, index) => {
      const valid =
        resolves(loop.from) && resolves(loop.to) && loop.from[0] === loop.to[0] && loop.from[1] > loop.to[1];
      if (!valid) {
        ctx.addIssue({
          code: "custom",
          path: ["loops", index],
          message: "A loop must go back from a later node to an earlier one in the same lane",
        });
      }
    });
  });

const projectSlugs = new Set(projects.map((project) => project.slug));

export const architecturesSchema = z
  .array(architectureSchema)
  .min(4)
  .max(6)
  .refine((items) => new Set(items.map((item) => item.id)).size === items.length, {
    message: "Architecture ids must be unique",
  })
  .refine((items) => items.every((item) => !item.projectSlug || projectSlugs.has(item.projectSlug)), {
    message: "projectSlug must name an existing project",
  });

export type Architecture = z.infer<typeof architectureSchema>;
export type ArchitectureLane = z.infer<typeof laneSchema>;
export type ArchitectureEdge = z.infer<typeof edgeSchema>;

export const architectures: Architecture[] = architecturesSchema.parse([
  {
    id: "distributed",
    label: "Distributed",
    caption:
      "Event-driven microservices behind an API gateway, with Kafka between services and a database per service.",
    projectSlug: "xstrela-phynd",
    lanes: [
      {
        nodes: ["Client", "API Gateway", "Kafka", "Microservices", "Postgres"],
      },
    ],
  },
  {
    id: "agentic-ai",
    label: "Agentic AI",
    caption: "A LangGraph agent that plans, calls tools and loops on their results before the LLM answers.",
    projectSlug: "gice-voice-assistant",
    lanes: [{ nodes: ["User", "Agent (LangGraph)", "Tools", "LLM"] }],
    loops: [{ from: [0, 2], to: [0, 1] }],
  },
  {
    id: "rag",
    label: "RAG",
    caption:
      "Documents are chunked and embedded into a vector store; each query retrieves the closest chunks to ground the LLM.",
    projectSlug: "monotelo",
    lanes: [
      { title: "Ingest", nodes: ["Docs", "Chunk", "Embed", "Vector DB"] },
      {
        title: "Query",
        nodes: ["Query", "Embed", "Retrieve", "LLM", "Answer"],
      },
    ],
    links: [{ from: [0, 3], to: [1, 2] }],
  },
  {
    id: "web3",
    label: "Web3",
    caption:
      "The dApp signs through the wallet into smart contracts; an indexer turns chain events into a queryable API.",
    projectSlug: "football-fantasy",
    lanes: [
      { title: "On-chain", nodes: ["dApp", "Wallet", "Smart Contract"] },
      { title: "Indexer", nodes: ["Chain Events", "Indexer", "DB", "API"] },
    ],
    links: [{ from: [0, 2], to: [1, 0] }],
  },
]);
