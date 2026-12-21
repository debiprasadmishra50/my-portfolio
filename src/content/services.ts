// Bundled into the api/quote Vercel Function (via src/lib/quote/schema.ts), and Turbopack cannot resolve the `.js`
// specifiers that function needs: import nothing but `zod` here. That is why `relatedProjects` slugs are checked
// against projects.ts in the services content test, not at module load.
import { z } from "zod";

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

export const categorySchema = z.object({
  id: slug,
  title: z.string().min(1),
  /** Short label for the page's section rail; falls back to `title`. Keep it to ~16 characters (it sits in the gutter). */
  navLabel: z.string().min(1).max(18).optional(),
  blurb: z.string().min(1),
  /** Shown with the group when it serves a different audience than client projects (e.g. individuals). */
  audienceNote: z.string().min(1).optional(),
});

/** USD, whole dollars. Leave `price` off a tier to show "Quote on request" (and emit no price in JSON-LD). */
export const priceSchema = z
  .object({
    min: z.number().int().positive(),
    max: z.number().int().positive().optional(),
    note: z.string().min(1).optional(),
  })
  .refine((price) => price.max === undefined || price.max >= price.min, { message: "price.max must be >= price.min" });

export const tierSchema = z.object({
  name: z.string().min(1),
  summary: z.string().min(1),
  price: priceSchema.optional(),
});

export const faqSchema = z.object({ q: z.string().min(1), a: z.string().min(1) });

export const serviceSchema = z.object({
  slug,
  category: slug,
  title: z.string().min(1).max(70),
  /** Meta description and card text. */
  summary: z.string().min(1).max(160),
  description: z.array(z.string().min(1)).min(1),
  audience: z.array(z.string().min(1)).min(1),
  deliverables: z.array(z.string().min(1)).min(1),
  tiers: z.array(tierSchema).min(1),
  timeline: z.string().min(1),
  faqs: z.array(faqSchema).default([]),
  relatedServices: z.array(slug).default([]),
  relatedProjects: z.array(slug).default([]),
  /** Extra search terms for the quote form's service picker. */
  keywords: z.array(z.string().min(1)).default([]),
});

export type ServiceCategory = z.infer<typeof categorySchema>;
export type ServicePrice = z.infer<typeof priceSchema>;
export type ServiceTier = z.infer<typeof tierSchema>;
export type ServiceFaq = z.infer<typeof faqSchema>;
export type Service = z.infer<typeof serviceSchema>;

function unique(values: readonly string[]): boolean {
  return new Set(values).size === values.length;
}

export const servicesCatalogueSchema = z
  .object({ categories: z.array(categorySchema).min(1), services: z.array(serviceSchema).min(1) })
  .superRefine(({ categories, services }, ctx) => {
    const issue = (message: string) => ctx.addIssue({ code: "custom", message });
    const categoryIds = new Set(categories.map((category) => category.id));
    const slugs = new Set(services.map((service) => service.slug));
    if (!unique(categories.map((category) => category.id))) issue("Category ids must be unique");
    if (!unique(services.map((service) => service.slug))) issue("Service slugs must be unique");
    if (!unique(services.map((service) => service.title))) issue("Service titles must be unique");
    for (const service of services) {
      if (!categoryIds.has(service.category)) issue(`${service.slug}: unknown category "${service.category}"`);
      for (const related of service.relatedServices) {
        if (related === service.slug) issue(`${service.slug}: relates to itself`);
        else if (!slugs.has(related)) issue(`${service.slug}: unknown related service "${related}"`);
      }
      if (service.relatedServices.length + service.relatedProjects.length === 0) {
        issue(`${service.slug}: needs at least one related service or project`);
      }
    }
    for (const category of categories) {
      if (!services.some((service) => service.category === category.id)) issue(`Category "${category.id}" has no services`);
    }
  });

// Launch data: no prices yet, so every tier renders "Quote on request". Add `price: { min, max?, note? }` (USD) to a tier later.
const catalogue = servicesCatalogueSchema.parse({
  categories: [
    {
      id: "architecture",
      title: "Software architecture",
      navLabel: "Architecture",
      blurb: "System design for products that have to stay up under real load: from a first HLD to a migration plan.",
    },
    {
      id: "ai",
      title: "AI engineering",
      navLabel: "AI",
      blurb: "Production LLM features: RAG assistants, voice agents and agentic workflows with guardrails and evals.",
    },
    {
      id: "web3",
      title: "Web3 & blockchain",
      navLabel: "Web3",
      blurb: "Smart contracts, wallets and token design on Ethereum, Polygon, Solana and Hedera.",
    },
    {
      id: "product",
      title: "Product builds",
      blurb: "Full-stack web and mobile products built end to end: Next.js, React Native, NestJS and PostgreSQL.",
    },
    {
      id: "cloud",
      title: "Cloud & DevOps",
      blurb: "AWS architecture, cost reduction and delivery pipelines that make releases routine.",
    },
    {
      id: "career",
      title: "Career & training",
      blurb: "Mentoring and workshops on system design, technical leadership and AI-assisted development.",
      audienceNote: "For individual engineers and engineering teams, not product builds.",
    },
  ],
  services: [
    // ── Architecture ─────────────────────────────────────────────────────────
    {
      slug: "software-architecture-design",
      category: "architecture",
      title: "Software architecture & system design",
      summary:
        "Freelance software architect for new products and rewrites: HLD, LLD, API design and capacity planning for systems that must scale.",
      description: [
        "A clear architecture before the first sprint saves months later. I design the high-level and low-level architecture of your system: service boundaries, data model, API contracts (REST, GraphQL, gRPC, WebSockets) and the resilience patterns it needs.",
        "This is the work I did as sole architect on XStrela/PHYND (99.99% availability, 150 ms p95 at 10k concurrent users) and on Monotelo, an AI tax-filing platform on web, iOS and Android.",
      ],
      audience: [
        "Founders and CTOs starting a new product",
        "Teams planning a rewrite or a major new module",
        "Agencies that need an architect for a client project",
      ],
      deliverables: [
        "High-level design: components, boundaries and data flows",
        "Low-level design for the critical modules",
        "API contracts and data model",
        "Capacity plan and non-functional requirements (availability, latency, cost)",
        "Architecture decision records and a delivery roadmap",
      ],
      tiers: [
        { name: "Architecture sprint", summary: "A focused design for one product or module, with HLD, key LLDs and decisions written down." },
        { name: "Full system design", summary: "End-to-end architecture, API contracts, data model, capacity plan and roadmap for the whole platform." },
      ],
      timeline: "Usually 1-4 weeks, depending on scope.",
      faqs: [
        {
          q: "Do you only design, or also build?",
          a: "Both. I can hand the design to your team and review their work, or lead the build myself as a contract technical lead.",
        },
        {
          q: "Which stacks do you design for?",
          a: "Mostly Node.js/NestJS, Python/FastAPI and Java/Spring on the backend, React/Next.js and React Native on the frontend, PostgreSQL and AWS. I will tell you early if your stack is outside what I know well.",
        },
      ],
      relatedServices: ["microservices-event-driven", "fractional-architect", "architecture-review"],
      relatedProjects: ["xstrela-phynd", "monotelo"],
      keywords: ["HLD", "LLD", "system design", "API design", "architect for hire"],
    },
    {
      slug: "microservices-event-driven",
      category: "architecture",
      title: "Microservices & event-driven architecture",
      summary:
        "Event-driven microservices with Kafka, RabbitMQ or NATS: service boundaries, CQRS, event sourcing and resilience patterns that hold up in production.",
      description: [
        "Microservices pay off only with the right boundaries and the right messaging. I design and build event-driven systems with Kafka, RabbitMQ or NATS JetStream, using patterns such as API Gateway, CQRS, Event Sourcing, Circuit Breaker, Bulkhead and Dead Letter Queues.",
        "If a modular monolith fits you better, I will say so. GICE runs on one, and it was the right call.",
      ],
      audience: [
        "Teams whose monolith has become the bottleneck",
        "Products expecting high concurrency or spiky traffic",
        "Platforms that need audit trails or replayable history",
      ],
      deliverables: [
        "Domain and service boundary map (DDD)",
        "Event and message design with delivery guarantees",
        "Migration plan from the current system, step by step",
        "Resilience patterns: retries, circuit breakers, DLQs, idempotency",
        "Reference implementation of the first services",
      ],
      tiers: [
        { name: "Migration plan", summary: "Boundaries, events and a staged migration plan your team can execute." },
        { name: "Plan + build", summary: "The plan plus hands-on implementation of the first services and the messaging backbone." },
      ],
      timeline: "Plan in 2-3 weeks; builds are scoped per phase.",
      faqs: [
        {
          q: "Will microservices make my product faster?",
          a: "Not by themselves. They help when teams or load need to scale independently. I start by checking whether that is your real problem.",
        },
        {
          q: "Which message broker should I use?",
          a: "It depends on ordering, retention and throughput needs. Kafka suits event streams and replay; RabbitMQ and NATS suit work queues and lower operational load. The design compares them for your case.",
        },
      ],
      relatedServices: ["software-architecture-design", "cloud-architecture-scaling"],
      relatedProjects: ["xstrela-phynd"],
      keywords: ["Kafka", "RabbitMQ", "NATS", "CQRS", "event sourcing", "monolith migration", "modular monolith"],
    },
    {
      slug: "architecture-review",
      category: "architecture",
      title: "Architecture & code review",
      summary:
        "An independent review of your architecture and codebase: scalability, security, reliability and cost risks, with a prioritised fix list.",
      description: [
        "A second opinion before a launch, a funding round or a big refactor. I review the architecture, the code and the infrastructure, and report what will break first and what to fix in which order.",
        "The review draws on years of code reviews as a technical lead and on the production incidents those systems were designed to survive.",
      ],
      audience: [
        "Founders preparing for launch, due diligence or a funding round",
        "Teams with recurring outages or slow releases",
        "Companies taking over a codebase from another vendor",
      ],
      deliverables: [
        "Written review of architecture, code quality, security and infrastructure",
        "Risk list ranked by impact and effort",
        "Concrete recommendations with examples from your code",
        "A walkthrough call with your team",
      ],
      tiers: [
        { name: "Focused review", summary: "One service, module or concern (for example performance or security)." },
        { name: "Full review", summary: "The whole system: architecture, code, data, infrastructure and delivery process." },
      ],
      timeline: "Usually 1-2 weeks after access is granted.",
      faqs: [
        {
          q: "What access do you need?",
          a: "Read access to the repositories and architecture docs, plus a call with someone who knows the system. Production access is optional and read-only.",
        },
        {
          q: "Will you sign an NDA?",
          a: "Yes, before any code or documents are shared.",
        },
      ],
      relatedServices: ["software-architecture-design", "aws-cost-optimisation"],
      relatedProjects: [],
      keywords: ["audit", "due diligence", "code review", "technical review"],
    },
    {
      slug: "fractional-architect",
      category: "architecture",
      title: "Fractional architect & contract tech lead",
      summary:
        "A part-time or contract software architect and technical lead: architecture, roadmap, code reviews, capacity planning and client delivery.",
      description: [
        "For teams that need senior technical ownership without a full-time hire. I take the architect or tech lead seat part-time: architecture and roadmap, estimates and capacity planning, code reviews, documentation and the conversations with stakeholders.",
        "On XStrela I held this role for three years as sole architect and technical lead with international clients, through a $10M Series A.",
      ],
      audience: [
        "Startups between their first engineers and a full-time CTO",
        "Agencies that need a lead for a large client project",
        "Teams whose lead has left mid-project",
      ],
      deliverables: [
        "Ongoing architecture ownership and decision records",
        "Roadmap, estimates and capacity planning",
        "Code reviews and engineering standards",
        "Mentoring for the team",
        "Stakeholder and client updates",
      ],
      tiers: [
        { name: "Part-time", summary: "A fixed number of days per month for architecture, reviews and planning." },
        { name: "Contract lead", summary: "A dedicated lead for a project or a set period, hands-on in the code." },
      ],
      timeline: "Monthly engagements; minimum period agreed upfront.",
      faqs: [
        {
          q: "Which time zones do you work with?",
          a: "I work remotely from India with clients worldwide, and plan overlap hours with your team as part of the engagement.",
        },
        {
          q: "Can you also write code?",
          a: "Yes. As a contract lead I usually contribute major parts of the code alongside reviews and planning.",
        },
      ],
      relatedServices: ["software-architecture-design", "tech-lead-coaching"],
      relatedProjects: ["xstrela-phynd"],
      keywords: ["fractional CTO", "technical lead", "contract architect", "part-time"],
    },

    // ── AI ───────────────────────────────────────────────────────────────────
    {
      slug: "rag-assistant-development",
      category: "ai",
      title: "RAG assistant & AI knowledge base",
      summary:
        "Retrieval-augmented generation (RAG) assistants on pgvector or Pinecone that answer from your own documents, with citations and grounding checks.",
      description: [
        "An assistant is only as good as what it retrieves. I build RAG pipelines end to end: ingestion and chunking, embeddings, vector search on pgvector or Pinecone, retrieval access control, and answers that cite their sources.",
        "Monotelo's assistant parses W-2 and 1099 PDFs, asks for missing data and explains every tax form; Isobot answers telemarketing calls from a Pinecone knowledge base.",
      ],
      audience: [
        "Products that need an assistant over their own documents or data",
        "Support and operations teams drowning in repeated questions",
        "Teams whose first RAG prototype gives unreliable answers",
      ],
      deliverables: [
        "Ingestion pipeline: parsing, chunking and embeddings",
        "Vector store and retrieval with access control",
        "Assistant API and UI integration",
        "Grounding, citation and faithfulness checks",
        "Evaluation set and baseline quality report",
      ],
      tiers: [
        { name: "Prototype", summary: "A working assistant over a sample of your data, with an evaluation baseline." },
        { name: "Production", summary: "A hardened pipeline with access control, guardrails, monitoring and evals." },
      ],
      timeline: "Prototype in 2-4 weeks; production scope agreed after it.",
      faqs: [
        {
          q: "Which LLMs do you use?",
          a: "Whichever fits the cost, latency and privacy needs. I have shipped with OpenAI models and routed models through Requesty, and design the pipeline so the model can be swapped.",
        },
        {
          q: "Will my data be used to train a model?",
          a: "The design uses providers and settings that do not train on your data, and keeps access control on retrieval so users only see what they are allowed to.",
        },
      ],
      relatedServices: ["ai-guardrails-evals", "agentic-ai-workflows"],
      relatedProjects: ["monotelo", "isobot"],
      keywords: ["RAG", "pgvector", "Pinecone", "LLM", "chatbot", "GenAI", "vector search"],
    },
    {
      slug: "voice-ai-agents",
      category: "ai",
      title: "Real-time voice AI agents",
      summary:
        "Production voice AI agents with LiveKit, Whisper and ElevenLabs: low-latency conversations, LangGraph state and tools that act on request.",
      description: [
        "Voice agents have to feel instant and stay on topic. I build real-time voice pipelines with LiveKit, speech-to-text (Whisper), voice activity detection (Silero), text-to-speech (ElevenLabs) and LLM reasoning with LangGraph state.",
        "I built Isobot, a voice AI for telemarketing, and the GICE voice assistant that explains charts and forms and acts on the user's request.",
      ],
      audience: [
        "Call centres and sales teams automating outbound or inbound calls",
        "Apps adding a hands-free assistant",
        "Teams whose voice prototype is too slow or goes off script",
      ],
      deliverables: [
        "Voice pipeline: STT, VAD, LLM and TTS orchestration",
        "Conversation state and tool calls",
        "Knowledge base integration (RAG)",
        "Guardrails for scope, abuse and PII",
        "Latency and quality measurements",
      ],
      tiers: [
        { name: "Pilot", summary: "One voice flow end to end, measured against your latency and quality targets." },
        { name: "Production", summary: "Multiple flows, integrations, guardrails, monitoring and deployment." },
      ],
      timeline: "Pilot in 3-5 weeks.",
      faqs: [
        {
          q: "Can the agent work in languages other than English?",
          a: "Often yes, depending on the speech and voice models available for the language. The pilot tests it on your real calls.",
        },
      ],
      relatedServices: ["rag-assistant-development", "ai-guardrails-evals"],
      relatedProjects: ["isobot", "gice-voice-assistant"],
      keywords: ["voice bot", "LiveKit", "Whisper", "ElevenLabs", "telemarketing", "speech"],
    },
    {
      slug: "agentic-ai-workflows",
      category: "ai",
      title: "Agentic AI workflows & LLM integration",
      summary:
        "Agentic workflows with LangGraph, CrewAI and MCP that automate multi-step work inside your product, with state, tools and human checkpoints.",
      description: [
        "Agents are useful when they have clear tools, state and limits. I design multi-agent and tool-using workflows with LangGraph and CrewAI, expose your systems to models through MCP and A2A APIs, and add the checkpoints where a human must approve.",
        "Isobot uses multi-agent orchestration in production; the GICE assistant acts on user requests through LangGraph state.",
      ],
      audience: [
        "Products adding AI features beyond a chat box",
        "Operations teams automating repetitive multi-step work",
        "Teams connecting internal tools to LLMs through MCP",
      ],
      deliverables: [
        "Workflow and agent design with tool definitions",
        "MCP server or API integration for your systems",
        "State, retries and human-in-the-loop steps",
        "Prompt and evaluation suite",
        "Cost and latency budget",
      ],
      tiers: [
        { name: "Single workflow", summary: "One automated workflow designed, built and evaluated." },
        { name: "Platform", summary: "Several workflows on a shared agent, tool and evaluation foundation." },
      ],
      timeline: "Usually 2-6 weeks per workflow.",
      faqs: [
        {
          q: "What is MCP and do I need it?",
          a: "The Model Context Protocol is a standard way to give models access to your tools and data. You need it when several AI clients should use the same tools; otherwise a direct integration may be simpler.",
        },
      ],
      relatedServices: ["rag-assistant-development", "ai-assisted-development-setup"],
      relatedProjects: ["isobot"],
      keywords: ["agents", "LangGraph", "CrewAI", "MCP", "A2A", "automation", "LLM integration"],
    },
    {
      slug: "ai-guardrails-evals",
      category: "ai",
      title: "LLM guardrails & evaluation",
      summary:
        "Guardrails for production LLM apps: prompt-injection and jailbreak detection, PII redaction, grounding checks and evals that catch regressions.",
      description: [
        "An LLM feature in production needs layers of protection. I add prompt-injection and jailbreak detection, PII redaction, intent and abuse filtering, retrieval RBAC and similarity thresholds, citation and grounding checks, faithfulness and schema validation.",
        "These are the layered guardrails I built for the GICE assistant, which handles users' financial data.",
      ],
      audience: [
        "Teams shipping an LLM feature to real users",
        "Regulated domains: finance, tax, health",
        "Products that had an AI incident or a near miss",
      ],
      deliverables: [
        "Threat review of the LLM feature",
        "Input and output guardrails",
        "Retrieval access control",
        "Evaluation suite with pass/fail thresholds",
        "Monitoring for guardrail hits",
      ],
      tiers: [
        { name: "Assessment", summary: "A review of your LLM feature with a prioritised list of gaps." },
        { name: "Implementation", summary: "The guardrails and evaluation suite built into your pipeline." },
      ],
      timeline: "Assessment in about 1 week.",
      faqs: [
        {
          q: "Do guardrails slow responses down?",
          a: "Some checks add latency, so they are layered: cheap checks on every request, heavier ones only where the risk justifies them.",
        },
      ],
      relatedServices: ["rag-assistant-development", "voice-ai-agents"],
      relatedProjects: ["gice-voice-assistant"],
      keywords: ["prompt injection", "jailbreak", "PII", "AI safety", "evals"],
    },
    {
      slug: "ai-assisted-development-setup",
      category: "ai",
      title: "AI-assisted development workflow setup",
      summary:
        "Set up Claude Code for your team: an agentic SDLC from requirements and architecture to tests, docs and deployment, with review gates.",
      description: [
        "AI coding tools pay off when they follow your process. I set up an agentic development workflow with Claude Code: requirements, architecture, spec-driven development, testing, git, documentation and deployment, with the review gates your team needs.",
        "I automated this pipeline end to end at Daniyal Technologies, where it supported shipping the POS auto-scheduler to production in 7 days.",
      ],
      audience: ["Engineering teams adopting AI coding tools", "Agencies that want consistent AI-assisted delivery"],
      deliverables: [
        "Workflow design matched to your process",
        "Agent and prompt configuration in your repositories",
        "Quality gates: tests, linting, reviews",
        "Team onboarding session",
      ],
      tiers: [
        { name: "Setup", summary: "The workflow configured in one repository with a hand-over session." },
        { name: "Rollout", summary: "Setup across repositories plus training and follow-up reviews." },
      ],
      timeline: "Usually 1-3 weeks.",
      faqs: [
        {
          q: "Does this replace code review?",
          a: "No. It adds automated checks and keeps a human review on every change that ships.",
        },
      ],
      relatedServices: ["team-workshops", "agentic-ai-workflows"],
      relatedProjects: ["simple-buddy-pos"],
      keywords: ["Claude Code", "AI coding", "SDLC automation", "developer productivity"],
    },

    // ── Web3 ─────────────────────────────────────────────────────────────────
    {
      slug: "smart-contract-dapp-development",
      category: "web3",
      title: "Smart contract & dApp development",
      summary:
        "Solana and EVM smart contracts with a wallet-connected frontend and off-chain services: escrow, scoring, settlement and on-chain rewards.",
      description: [
        "A dApp is smart contracts plus the off-chain systems around them. I architect and build both: contracts on Solana or EVM chains, indexers, real-time off-chain data and a wallet-integrated frontend.",
        "For Football Fantasy on Solana I designed Match Manager, Escrow and Scoring contracts with real-time EPL scoring, leaderboards and mini-leagues.",
      ],
      audience: ["Web3 startups building their first dApp", "Web2 products adding on-chain features"],
      deliverables: [
        "Contract architecture and implementation",
        "Off-chain services: indexer, data sync, APIs",
        "Wallet-connected frontend",
        "Test suite and deployment scripts",
        "Preparation for an external security audit",
      ],
      tiers: [
        { name: "Contracts", summary: "Smart contracts with tests and deployment, ready for audit." },
        { name: "Full dApp", summary: "Contracts, off-chain services and frontend built together." },
      ],
      timeline: "Usually 4-12 weeks, depending on scope.",
      faqs: [
        {
          q: "Do you audit smart contracts?",
          a: "I build with tests and review in mind, but recommend an independent audit firm before mainnet for anything holding user funds.",
        },
      ],
      relatedServices: ["tokenomics-design", "crypto-wallet-development"],
      relatedProjects: ["football-fantasy", "xstrela-phynd"],
      keywords: ["Solana", "Ethereum", "EVM", "smart contracts", "Web3", "escrow"],
    },
    {
      slug: "tokenomics-design",
      category: "web3",
      title: "Tokenomics design & token launch",
      summary:
        "Tokenomics design for Web3 products: supply, emission, incentives and utility, through to an ERC-20 launch and DeFi integration.",
      description: [
        "A token needs a reason to exist and rules that survive real users. I design supply, emission schedules, incentives and utility, then implement the token and the integrations around it.",
        "For GICE I worked on the tokenomics, the ERC-20 launch and the DeFi integrations, including SushiSwap token swaps.",
      ],
      audience: ["Web3 founders planning a token", "Products adding rewards or utility tokens"],
      deliverables: [
        "Token model: supply, emission, allocation and vesting",
        "Incentive and utility design",
        "ERC-20 contract and launch plan",
        "DEX and DeFi integration plan",
      ],
      tiers: [
        { name: "Token model", summary: "The tokenomics design and documentation." },
        { name: "Model + launch", summary: "The design plus the contract, launch and integrations." },
      ],
      timeline: "Model in 2-4 weeks.",
      faqs: [
        {
          q: "Do you give legal or investment advice?",
          a: "No. I design the technical and economic model; token launches need advice from lawyers in your jurisdictions.",
        },
      ],
      relatedServices: ["smart-contract-dapp-development", "crypto-wallet-development"],
      relatedProjects: ["gice-wallet"],
      keywords: ["token", "ERC-20", "DeFi", "token economics", "emission", "incentives"],
    },
    {
      slug: "crypto-wallet-development",
      category: "web3",
      title: "Crypto wallet development",
      summary:
        "Non-custodial and hybrid crypto wallets for iOS and Android: multi-chain support, KMS-backed keys, swaps and on/off-ramp integration.",
      description: [
        "Wallets carry real money, so security and UX have to be right together. I architect and build mobile wallets in React Native: non-custodial or KMS-backed hybrid keys, multi-chain support, swaps and on/off-ramp.",
        "I led the GICE non-custodial wallet across Ethereum L1 and Polygon L2 and the PICO hybrid wallet with online and offline security modes.",
      ],
      audience: ["Web3 products that need their own wallet", "Fintech teams adding crypto features"],
      deliverables: [
        "Wallet architecture and key management design",
        "iOS and Android app (React Native)",
        "Chain, swap and on/off-ramp integrations",
        "Security review and store release",
      ],
      tiers: [
        { name: "Architecture", summary: "Key management and wallet architecture, ready for your team to build." },
        { name: "Build", summary: "The wallet app designed, built and released to the stores." },
      ],
      timeline: "Builds usually take 8-16 weeks.",
      faqs: [
        {
          q: "Custodial or non-custodial?",
          a: "It depends on your users and regulation. Non-custodial gives users control; KMS-backed hybrid models trade some of that for recovery and convenience.",
        },
      ],
      relatedServices: ["smart-contract-dapp-development", "mobile-app-development"],
      relatedProjects: ["gice-wallet", "pico-wallet"],
      keywords: ["wallet", "non-custodial", "Polygon", "KMS", "React Native", "crypto app"],
    },
    {
      slug: "blockchain-traceability",
      category: "web3",
      title: "Blockchain traceability & compliance",
      summary:
        "Tamper-proof records and cryptographic audit trails on Hedera for supply chains and compliance workflows, with IoT tracking.",
      description: [
        "Some records must be provably unchanged. I design systems that anchor documents and events on Hedera Hashgraph for tamper-proof audit trails, and connect them to IoT tracking and existing data feeds.",
        "Tinium HazMat automates digital shipping records and compliance for hazardous materials, with CHEMTREC ingestion and live shipment tracking.",
      ],
      audience: ["Logistics and supply-chain companies", "Teams with strict audit or compliance requirements"],
      deliverables: [
        "Traceability architecture and data model",
        "On-chain anchoring and verification",
        "IoT and third-party data ingestion",
        "Audit trail and document workflows",
      ],
      tiers: [
        { name: "Design", summary: "Architecture and proof of concept for one record type." },
        { name: "Platform", summary: "A production platform for your document and tracking workflows." },
      ],
      timeline: "Proof of concept in 3-6 weeks.",
      faqs: [
        {
          q: "Why Hedera?",
          a: "Predictable low fees and fast finality suit high-volume record anchoring. Other chains are possible if your partners require them.",
        },
      ],
      relatedServices: ["software-architecture-design", "smart-contract-dapp-development"],
      relatedProjects: ["tinium-hazmat"],
      keywords: ["Hedera", "supply chain", "audit trail", "IoT", "compliance", "traceability"],
    },

    // ── Product builds ───────────────────────────────────────────────────────
    {
      slug: "mvp-development",
      category: "product",
      title: "MVP & full-stack product development",
      summary:
        "From idea to launched MVP: Next.js web app, NestJS or FastAPI backend, PostgreSQL and AWS, built by an architect who owns it to release.",
      description: [
        "An MVP should be small, but its foundations should not need a rewrite. I take a product from requirements to a launched MVP: architecture, backend, web frontend, deployment and the first release.",
        "Monotelo went from concept to an AI tax-filing platform on web, iOS and Android with me as sole architect and technical lead.",
      ],
      audience: ["Non-technical founders", "Startups validating a new product", "Companies launching a new business line"],
      deliverables: [
        "Scoped feature list and architecture",
        "Web app and backend",
        "Authentication, payments or other integrations as needed",
        "CI/CD and production deployment",
        "Hand-over docs for the team that takes it next",
      ],
      tiers: [
        { name: "Prototype", summary: "A clickable, working core flow to test with users." },
        { name: "MVP", summary: "A launch-ready product with the core features, deployed and monitored." },
      ],
      timeline: "Usually 6-12 weeks for an MVP.",
      faqs: [
        {
          q: "Who owns the code?",
          a: "You do. The code lives in your repositories from day one.",
        },
        {
          q: "What happens after launch?",
          a: "I can stay on for iterations and support, or hand over to your team with documentation and a walkthrough.",
        },
      ],
      relatedServices: ["mobile-app-development", "software-architecture-design"],
      relatedProjects: ["monotelo", "simple-buddy-pos"],
      keywords: ["MVP", "startup", "Next.js", "NestJS", "full-stack", "web app"],
    },
    {
      slug: "mobile-app-development",
      category: "product",
      title: "React Native mobile app development",
      summary:
        "Cross-platform iOS and Android apps in React Native with Expo Router: secure backends, push notifications and App Store releases.",
      description: [
        "One codebase for iOS and Android, without cutting corners on security or store releases. I build React Native apps with Expo Router, connected to secure backends, with push notifications and rolling store releases.",
        "I owned the App Store and Play Store releases for GICE and built Monotelo's mobile apps.",
      ],
      audience: ["Products adding a mobile app", "Teams moving from separate native apps to one codebase"],
      deliverables: [
        "iOS and Android app (React Native, Expo Router)",
        "Backend and API integration",
        "Push notifications (Firebase)",
        "App Store and Play Store release",
      ],
      tiers: [
        { name: "Core app", summary: "The main flows on both platforms, released to the stores." },
        { name: "Full product", summary: "App, backend and release pipeline built together." },
      ],
      timeline: "Usually 8-14 weeks.",
      faqs: [
        {
          q: "Is React Native fast enough?",
          a: "For most business, finance and content apps, yes. Heavy 3D or real-time graphics may need native modules.",
        },
      ],
      relatedServices: ["mvp-development", "crypto-wallet-development"],
      relatedProjects: ["gice-wallet", "monotelo"],
      keywords: ["React Native", "Expo", "iOS", "Android", "mobile app"],
    },
    {
      slug: "marketplace-ecommerce-development",
      category: "product",
      title: "Marketplace & e-commerce development",
      summary:
        "Marketplaces and e-commerce platforms on NestJS and PostgreSQL: Stripe payments, carts, coupons, gift cards and third-party catalogues.",
      description: [
        "Marketplaces are mostly the hard parts: payments that must not double-charge, inventory, coupons and integrations. I build them on NestJS and PostgreSQL with Stripe (webhooks and retries) and a React storefront.",
        "As backend lead I migrated leaptrade.com to arkade.gg, a game marketplace with Steam and IGDB metadata.",
      ],
      audience: ["Marketplace startups", "Stores outgrowing an off-the-shelf platform"],
      deliverables: [
        "Marketplace backend and data model",
        "Stripe payments with webhooks and retries",
        "Cart, checkout, coupons and gift cards",
        "Storefront and admin",
        "Data migration from the old platform",
      ],
      tiers: [
        { name: "Payments & checkout", summary: "Checkout and Stripe integration added to an existing product." },
        { name: "Full marketplace", summary: "Backend, storefront, payments and migration." },
      ],
      timeline: "Usually 6-16 weeks.",
      faqs: [
        {
          q: "Can you migrate from my current platform?",
          a: "Yes. The migration plan covers products, users and orders, and how to switch over without losing sales.",
        },
      ],
      relatedServices: ["mvp-development", "cloud-architecture-scaling"],
      relatedProjects: ["arkade-gg"],
      keywords: ["marketplace", "e-commerce", "Stripe", "payments", "checkout"],
    },

    // ── Cloud & DevOps ───────────────────────────────────────────────────────
    {
      slug: "aws-cost-optimisation",
      category: "cloud",
      title: "AWS cost optimisation",
      summary:
        "Cut your AWS bill without hurting reliability: right-sizing, caching, architecture changes and retention policies. GICE spend dropped ~50%.",
      description: [
        "Cloud bills grow quietly. I review where the money goes and reduce it with right-sizing, caching, architecture improvements and data retention policies, without trading away reliability.",
        "On GICE these changes reduced AWS spend by about 50%.",
      ],
      audience: ["Startups whose AWS bill grows faster than revenue", "Teams preparing budgets or a funding round"],
      deliverables: [
        "Cost breakdown by service and workload",
        "Savings plan ranked by effort and risk",
        "Implementation of the agreed changes",
        "Before/after cost report",
      ],
      tiers: [
        { name: "Cost review", summary: "Analysis and a prioritised savings plan." },
        { name: "Review + changes", summary: "The plan plus implementing the changes with your team." },
      ],
      timeline: "Review in about 1-2 weeks.",
      faqs: [
        {
          q: "How much can I save?",
          a: "It depends on how the system was built. The review estimates savings per change before anything is touched.",
        },
      ],
      relatedServices: ["cloud-architecture-scaling", "architecture-review"],
      relatedProjects: ["gice-wallet"],
      keywords: ["AWS", "cloud cost", "FinOps", "right-sizing", "cost reduction"],
    },
    {
      slug: "cloud-architecture-scaling",
      category: "cloud",
      title: "Cloud architecture & scalability",
      summary:
        "AWS architecture for high availability and scale: Multi-AZ, horizontal scaling, caching and observability for 99.99% uptime targets.",
      description: [
        "Scaling is a design decision before it is an infrastructure one. I design AWS architectures for availability and load: Multi-AZ deployment, horizontal and vertical scaling, caching, fault tolerance and observability.",
        "XStrela/PHYND ran at 99.99% availability in the US with 150 ms p95 latency at 10k concurrent users and around 100M requests a month.",
      ],
      audience: ["Products expecting rapid growth", "Teams with outages under peak load"],
      deliverables: [
        "Target cloud architecture",
        "Scaling and failover design",
        "Observability: metrics, logs, traces and alerts",
        "Load test plan and results",
        "Infrastructure as code (Terraform)",
      ],
      tiers: [
        { name: "Design", summary: "Target architecture and scaling plan." },
        { name: "Design + implementation", summary: "The architecture built with infrastructure as code and load-tested." },
      ],
      timeline: "Design in 2-3 weeks.",
      faqs: [
        {
          q: "Do you work with clouds other than AWS?",
          a: "AWS and Firebase are where I have production experience. For other clouds I will say upfront what I can and cannot cover.",
        },
      ],
      relatedServices: ["microservices-event-driven", "ci-cd-devops-setup"],
      relatedProjects: ["xstrela-phynd"],
      keywords: ["AWS", "high availability", "Multi-AZ", "scaling", "observability", "Terraform"],
    },
    {
      slug: "ci-cd-devops-setup",
      category: "cloud",
      title: "CI/CD & DevOps setup",
      summary:
        "Delivery pipelines that make releases routine: Docker, Kubernetes, CI/CD, Terraform and automated checks from commit to production.",
      description: [
        "Releases should be boring. I set up CI/CD pipelines with automated tests and checks, containerised deployments with Docker and Kubernetes, and infrastructure as code with Terraform.",
        "I own deployment and CI/CD for the Simple POS and Buddy POS operations hub.",
      ],
      audience: ["Teams deploying by hand", "Products with slow or risky releases"],
      deliverables: [
        "CI pipeline: build, test, lint, security checks",
        "CD pipeline with staging and production",
        "Containerisation (Docker, Kubernetes where it fits)",
        "Infrastructure as code",
        "Runbook for the team",
      ],
      tiers: [
        { name: "Pipeline", summary: "CI/CD for one application." },
        { name: "Platform", summary: "Pipelines, environments and infrastructure as code across services." },
      ],
      timeline: "Usually 1-4 weeks.",
      faqs: [
        {
          q: "Do I need Kubernetes?",
          a: "Often not. Many products run well on managed services; Kubernetes is worth it when you have many services and the team to run it.",
        },
      ],
      relatedServices: ["cloud-architecture-scaling", "ai-assisted-development-setup"],
      relatedProjects: ["simple-buddy-pos"],
      keywords: ["CI/CD", "DevOps", "Docker", "Kubernetes", "Terraform", "GitHub Actions"],
    },

    // ── Career & training ────────────────────────────────────────────────────
    {
      slug: "system-design-mentoring",
      category: "career",
      title: "System design mentoring",
      summary:
        "One-to-one system design mentoring for engineers moving toward senior, staff or architect roles, based on real production systems.",
      description: [
        "System design is learned by designing. In one-to-one sessions we work through real problems: service boundaries, data models, scaling, trade-offs and how to explain them, drawing on systems I have taken to production.",
      ],
      audience: [
        "Engineers preparing for senior, staff or architect roles",
        "Developers preparing for system design interviews",
      ],
      deliverables: [
        "Regular one-to-one sessions",
        "Design exercises with written feedback",
        "A learning plan for your goals",
      ],
      tiers: [
        { name: "Single session", summary: "One session on a topic or a design of your choice." },
        { name: "Mentoring programme", summary: "A series of sessions over several weeks with exercises between them." },
      ],
      timeline: "Sessions booked weekly or fortnightly.",
      faqs: [
        {
          q: "Is this interview coaching?",
          a: "It can include mock system design interviews, but the focus is designing real systems well.",
        },
      ],
      relatedServices: ["tech-lead-coaching", "team-workshops"],
      relatedProjects: [],
      keywords: ["mentor", "mentorship", "system design interview", "career", "coaching"],
    },
    {
      slug: "tech-lead-coaching",
      category: "career",
      title: "Technical leadership coaching",
      summary:
        "Coaching for new tech leads: capacity planning, estimates, code reviews, stakeholder management and owning delivery end to end.",
      description: [
        "The step from senior engineer to tech lead is mostly new skills: planning, estimating, reviewing, deciding and communicating with clients and stakeholders. I coach new leads through it with the practices I use as a technical lead.",
      ],
      audience: ["Engineers newly promoted to tech lead", "Leads taking on client-facing delivery"],
      deliverables: [
        "One-to-one coaching sessions",
        "Templates for planning, estimates and decision records",
        "Review of your real plans and documents",
      ],
      tiers: [
        { name: "Single session", summary: "One session on a current leadership challenge." },
        { name: "Coaching programme", summary: "Regular sessions over a few months." },
      ],
      timeline: "Sessions booked weekly or fortnightly.",
      faqs: [
        {
          q: "Can my company pay for this?",
          a: "Yes. I can invoice your company directly.",
        },
      ],
      relatedServices: ["system-design-mentoring", "fractional-architect"],
      relatedProjects: [],
      keywords: ["tech lead", "leadership", "engineering manager", "coaching", "estimation"],
    },
    {
      slug: "team-workshops",
      category: "career",
      title: "Engineering team workshops",
      summary:
        "Hands-on workshops for engineering teams on system design, event-driven architecture, production RAG and AI-assisted development.",
      description: [
        "Practical workshops for your team, built around your own systems where possible: system design and architecture patterns, event-driven microservices, production RAG and LLM guardrails, or AI-assisted development with Claude Code.",
      ],
      audience: ["Engineering teams adopting a new architecture or AI tooling", "Companies running internal training"],
      deliverables: ["Workshop tailored to your team", "Exercises and materials", "Follow-up Q&A session"],
      tiers: [
        { name: "Half-day workshop", summary: "One topic, remote, for one team." },
        { name: "Workshop series", summary: "Several sessions with exercises between them." },
      ],
      timeline: "Scheduled 2-4 weeks ahead.",
      faqs: [
        {
          q: "Are workshops remote?",
          a: "Yes, they are run remotely.",
        },
      ],
      relatedServices: ["ai-assisted-development-setup", "system-design-mentoring"],
      relatedProjects: [],
      keywords: ["training", "workshop", "team training", "upskilling"],
    },
  ],
});

export const categories: ServiceCategory[] = catalogue.categories;
export const services: Service[] = catalogue.services;

/** Every service slug (the parse above guarantees at least one). Used by the quote schema to validate `service`. */
export const serviceSlugs = services.map((service) => service.slug) as [string, ...string[]];

export function getService(slug: string): Service | undefined {
  return services.find((service) => service.slug === slug);
}

/** Categories in display order, each with its services. */
export function servicesByCategory(): { category: ServiceCategory; services: Service[] }[] {
  return categories.map((category) => ({
    category,
    services: services.filter((service) => service.category === category.id),
  }));
}
