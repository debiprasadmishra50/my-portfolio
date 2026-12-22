import { z } from "zod";

const metricSchema = z.object({
  value: z.string().min(1),
  label: z.string().min(1),
});

export const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  summary: z.string().min(1),
  role: z.string().min(1),
  tags: z.array(z.string().min(1)).min(1),
  url: z.url({ protocol: /^https$/ }).optional(),
  featured: z.boolean(),
  metrics: z.array(metricSchema).default([]),
  patterns: z.array(z.string().min(1)).default([]),
});

export const projectsSchema = z
  .array(projectSchema)
  .min(1)
  .refine((items) => items.filter((item) => item.featured).length === 1, {
    message: "Exactly one project must be featured",
  });

export type Project = z.infer<typeof projectSchema>;
export type ProjectMetric = z.infer<typeof metricSchema>;

export const projects: Project[] = projectsSchema.parse([
  {
    slug: "xstrela-phynd",
    title: "XStrela → PHYND",
    summary:
      "A Web2 + Web3 cloud-gaming asset marketplace on Ethereum and Solana, later re-architected into PHYND: an ad-revenue cloud-gaming platform, now on Samsung, LG and Amazon Fire TV, that streams games over the internet and replaces the console.",
    role: "Sole architect & technical lead",
    tags: ["Event-driven microservices", "Kafka", "NestJS", "PostgreSQL", "AWS Multi-AZ", "Ethereum", "Solana"],
    url: "https://phynd.co/",
    featured: true,
    metrics: [
      { value: "99.99%", label: "availability (US)" },
      { value: "150 ms", label: "p95 latency" },
      { value: "10k", label: "concurrent users" },
      { value: "~100M", label: "requests / month" },
      { value: "350 ms", label: "p99 latency" },
      { value: "$10M", label: "Series A secured" },
    ],
    patterns: [
      "API Gateway",
      "Aggregation",
      "Optimistic Concurrency Control",
      "Circuit Breaker",
      "Dead Letter Queue",
      "Database per Service",
      "CQRS",
      "Bulkhead",
      "Event Sourcing",
    ],
  },
  {
    slug: "simple-buddy-pos",
    title: "Simple POS / Buddy POS",
    summary:
      "Operations hub for two POS products: auto-scheduling across time zones and stores, shipped in 7 days, plus roles, permissions and compliance checks.",
    role: "Sole owner",
    tags: ["Scheduling algorithm", "CI/CD", "Full-stack", "Automation", "Security"],
    url: "https://simplecommerce.io/",
    featured: false,
  },
  {
    slug: "football-fantasy",
    title: "Football Fantasy on Solana",
    summary:
      "Web3 fantasy football with Match Manager, Escrow and Scoring smart contracts, real-time EPL scoring, leaderboards and mini-leagues.",
    role: "Architect & lead",
    tags: ["Solana", "Smart contracts", "WebSockets", "Queues"],
    url: "https://ffbgame.com/",
    featured: false,
  },
  {
    slug: "gice-wallet",
    title: "GICE Wallet",
    summary:
      "Non-custodial mobile wallet across Ethereum L1 + Polygon L2 with DeFi integrations, on/off-ramp, SushiSwap swaps and an ERC-20 launch. Cloud spend later cut by ~50%.",
    role: "Lead architect",
    tags: ["React Native", "GraphQL", "PostgreSQL RLS", "Polygon"],
    featured: false,
  },
  {
    slug: "gice-voice-assistant",
    title: "GICE AI Voice Assistant",
    summary:
      "Real-time voice assistant that explains charts and forms and acts on request, with LangGraph conversation state and layered AI guardrails.",
    role: "Architect & developer",
    tags: ["FastAPI", "LangGraph", "LiveKit", "ElevenLabs"],
    featured: false,
  },
  {
    slug: "monotelo",
    title: "Monotelo",
    summary:
      "AI-driven US tax filing on web, iOS and Android. W-2/1099 PDF parsing auto-fills forms; a RAG assistant on pgvector asks for missing data and explains every form.",
    role: "Sole architect & technical lead",
    tags: ["Next.js", "React Native", "NestJS", "RAG", "pgvector"],
    featured: false,
  },
  {
    slug: "isobot",
    title: "Isobot",
    summary:
      "Production voice AI for telemarketing, backed by a Pinecone RAG knowledge base and multi-agent orchestration.",
    role: "Architect & developer",
    tags: ["LiveKit", "Whisper", "OpenAI", "Requesty", "Pinecone", "LangGraph", "CrewAI", "ElevenLabs"],
    featured: false,
  },
  {
    slug: "tinium-hazmat",
    title: "Tinium HazMat",
    summary:
      "Supply-chain platform with tamper-proof Digital Shipping Records, cryptographic audit trails, IoT shipment tracking and CHEMTREC ingestion.",
    role: "Architect & lead",
    tags: ["Hedera Hashgraph", "IoT", "Compliance"],
    featured: false,
  },
  {
    slug: "pico-wallet",
    title: "PICO Wallet",
    summary: "Hybrid wallet with KMS-backed keys, AWS Cognito auth and online/offline security modes.",
    role: "Research & team lead",
    tags: ["AWS KMS", "Cognito", "Security"],
    featured: false,
  },
  {
    slug: "arkade-gg",
    title: "arkade.gg",
    summary:
      "Game marketplace migrated from leaptrade.com: NestJS/PostgreSQL backend, React storefront, Stripe payments and Steam/IGDB metadata.",
    role: "Backend lead",
    tags: ["NestJS", "PostgreSQL", "Stripe", "React"],
    featured: false,
  },
]);

const featured = projects.find((project) => project.featured);
if (!featured) throw new Error("projects: exactly one project must be featured");

/** The case-study project; its first four metrics also feed the hero strip. */
export const featuredProject: Project = featured;
export const otherProjects: Project[] = projects.filter((project) => !project.featured);
