// Bundled into the api/quote Vercel Function (via src/lib/quote/schema.ts), and Turbopack cannot resolve the `.js`
// specifiers that function needs: import nothing but `zod` here. That is why `relatedProjects` slugs are checked
// against projects.ts in the services content test, not at module load.
import { z } from "zod";

const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

/** Allow-listed icon names; `src/features/services/icons.ts` maps each one to a lucide component. */
export const iconNames = [
  "layers",
  "brain",
  "coins",
  "rocket",
  "cloud",
  "graduation-cap",
  "shield-check",
  "server",
  "smartphone",
  "globe",
  "git-branch",
  "database",
  "gauge",
  "mic",
  "workflow",
  "wallet",
  "code",
  "users",
  "search",
  "file-text",
  "wrench",
] as const;
const icon = z.enum(iconNames);

export const stepSchema = z.object({ title: z.string().min(1).max(40), text: z.string().min(1).max(160) });
export const outcomeSchema = z.object({ icon, title: z.string().min(1).max(50), text: z.string().min(1).max(140) });
/** One stage of the visual timeline; `duration` is free text such as "1-2 weeks". */
export const phaseSchema = z.object({ label: z.string().min(1).max(30), duration: z.string().min(1).max(20) });
export const glossarySchema = z.object({ term: z.string().min(1).max(40), meaning: z.string().min(1).max(200) });

export const categorySchema = z.object({
  id: slug,
  title: z.string().min(1),
  /** Short label for the page's section rail; falls back to `title`. Keep it to ~16 characters (it sits in the gutter). */
  navLabel: z.string().min(1).max(18).optional(),
  icon,
  /** Jargon-free line for non-technical visitors, shown with the group. */
  plain: z.string().min(1).max(120),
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
  /** H1, card name and service picker label. */
  title: z.string().min(1).max(70),
  /** `<title>` and `og:title`: keyword-led, at most 60 characters. */
  seoTitle: z.string().min(1).max(60),
  icon,
  /** Meta description and card text: leads with the plain-language benefit. */
  summary: z.string().min(1).max(160),
  /** "In plain English" box: what this is, for a visitor with no technical background. */
  plain: z.string().min(20).max(220),
  /** Technical detail for technical buyers. */
  description: z.array(z.string().min(1)).min(1),
  audience: z.array(z.string().min(1)).min(1),
  deliverables: z.array(z.string().min(1)).min(1),
  tiers: z.array(tierSchema).min(1),
  /** One-line timeline summary (meta, quote form, JSON-LD); `phases` is the visual version. */
  timeline: z.string().min(1),
  /** "How it works" flow. */
  steps: z.array(stepSchema).min(3).max(5),
  outcomes: z.array(outcomeSchema).min(2).max(4),
  phases: z.array(phaseSchema).min(2).max(5),
  /** Jargon used on the page, explained; empty hides the glossary. */
  glossary: z.array(glossarySchema).max(6).default([]),
  faqs: z.array(faqSchema).default([]),
  relatedServices: z.array(slug).default([]),
  relatedProjects: z.array(slug).default([]),
  /** Extra search terms for the quote form's service picker. */
  keywords: z.array(z.string().min(1)).default([]),
});

/** Hub "What do you need?" entry: a plain-language goal pointing at the services that meet it. */
export const goalSchema = z.object({
  id: slug,
  label: z.string().min(1).max(60),
  text: z.string().min(1).max(140),
  icon,
  services: z.array(slug).min(1).max(4),
});

export type IconName = (typeof iconNames)[number];
export type ServiceCategory = z.infer<typeof categorySchema>;
export type ServicePrice = z.infer<typeof priceSchema>;
export type ServiceTier = z.infer<typeof tierSchema>;
export type ServiceFaq = z.infer<typeof faqSchema>;
export type ServiceStep = z.infer<typeof stepSchema>;
export type ServiceOutcome = z.infer<typeof outcomeSchema>;
export type ServicePhase = z.infer<typeof phaseSchema>;
export type GlossaryEntry = z.infer<typeof glossarySchema>;
export type ServiceGoal = z.infer<typeof goalSchema>;
export type Service = z.infer<typeof serviceSchema>;

function unique(values: readonly string[]): boolean {
  return new Set(values).size === values.length;
}

export const servicesCatalogueSchema = z
  .object({
    categories: z.array(categorySchema).min(1),
    services: z.array(serviceSchema).min(1),
    goals: z.array(goalSchema).min(4).max(8),
    /** Hub "How we work together" flow. */
    workProcess: z.array(stepSchema).min(3).max(5),
    hubFaqs: z.array(faqSchema).min(3).max(8),
  })
  .superRefine(({ categories, services, goals }, ctx) => {
    const issue = (message: string) => ctx.addIssue({ code: "custom", message });
    const categoryIds = new Set(categories.map((category) => category.id));
    const slugs = new Set(services.map((service) => service.slug));
    if (!unique(categories.map((category) => category.id))) issue("Category ids must be unique");
    if (!unique(services.map((service) => service.slug))) issue("Service slugs must be unique");
    if (!unique(services.map((service) => service.title))) issue("Service titles must be unique");
    if (!unique(services.map((service) => service.seoTitle))) issue("Service SEO titles must be unique");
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
    if (!unique(goals.map((goal) => goal.id))) issue("Goal ids must be unique");
    for (const goal of goals) {
      for (const service of goal.services) {
        if (!slugs.has(service)) issue(`goal ${goal.id}: unknown service "${service}"`);
      }
    }
  });

// Launch data: no prices yet, so every tier renders "Quote on request". Add `price: { min, max?, note? }` (USD) to a tier later.
const catalogue = servicesCatalogueSchema.parse({
  categories: [
    {
      id: "architecture",
      title: "Software architecture",
      navLabel: "Architecture",
      icon: "layers",
      plain: "Plan how your software is built, so it stays fast, reliable and affordable as you grow.",
      blurb: "System design for products that have to stay up under real load: from a first HLD to a migration plan.",
    },
    {
      id: "ai",
      title: "AI engineering",
      navLabel: "AI",
      icon: "brain",
      plain: "Put agentic AI to work in your business: chatbots, voice assistants and automation that stay accurate and safe.",
      blurb: "Production LLM features: RAG assistants, voice agents and agentic workflows with guardrails and evals.",
    },
    {
      id: "web3",
      title: "Web3 & blockchain",
      navLabel: "Web3",
      icon: "coins",
      plain: "Build crypto and blockchain products: smart contracts, tokens, wallets and records nobody can tamper with.",
      blurb: "Smart contracts, wallets and token design on Ethereum, Polygon, Solana and Hedera.",
    },
    {
      id: "product",
      title: "Product builds",
      icon: "rocket",
      plain: "Turn your idea into a working website or mobile app that real customers can use.",
      blurb: "Full-stack web and mobile products built end to end: Next.js, React Native, NestJS and PostgreSQL.",
    },
    {
      id: "cloud",
      title: "Cloud & DevOps",
      icon: "cloud",
      plain: "Lower cloud bills, fewer outages and releases that happen at the press of a button.",
      blurb: "AWS architecture, cost reduction and delivery pipelines that make releases routine.",
    },
    {
      id: "career",
      title: "Career & training",
      icon: "graduation-cap",
      plain: "One-to-one mentoring and team training for engineers who want to grow.",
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
      seoTitle: "Software Architect for Hire | System Design",
      icon: "layers",
      summary:
        "Hire a software architect to plan your app before it is built: system design, API contracts and a capacity plan for products that must scale.",
      plain:
        "Before anyone writes code, I draw up the plan for your software: what the parts are, how they work together and how it copes as more people use it. Your developers then build from a clear blueprint.",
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
      steps: [
        { title: "Understand your goals", text: "We talk about your product, your users, your budget and what must never go wrong." },
        { title: "Map the system", text: "I sketch the main parts of the system and how data moves between them, and check it against your goals." },
        { title: "Design the details", text: "The risky parts get a detailed design: data model, API contracts and how they handle failure." },
        { title: "Hand over the blueprint", text: "You get the written design, the decisions behind it and a roadmap your team can build from." },
      ],
      outcomes: [
        { icon: "file-text", title: "A plan your developers can follow", text: "Clear documents instead of guesswork, so everyone builds the same thing." },
        { icon: "wrench", title: "Fewer costly rewrites", text: "Big decisions are made once, on paper, before they are expensive to change." },
        { icon: "gauge", title: "Ready for growth", text: "The design states how many users it must handle and how it will keep up." },
      ],
      phases: [
        { label: "Discovery", duration: "First days" },
        { label: "System design", duration: "1-3 weeks" },
        { label: "Review and hand-over", duration: "Final days" },
      ],
      glossary: [
        { term: "High-level design (HLD)", meaning: "The big-picture map of a system: its main parts and how they connect." },
        { term: "Low-level design (LLD)", meaning: "The detailed plan for one part: its data, functions and rules." },
        { term: "API", meaning: "The agreed way two pieces of software talk to each other, for example your app and its server." },
        { term: "Capacity plan", meaning: "An estimate of how many users and how much data the system must handle, and what that needs." },
        { term: "p95 latency", meaning: "The response time that 95 out of 100 requests beat. Lower means a faster-feeling app." },
      ],
      faqs: [
        {
          q: "Do you only design, or also build?",
          a: "Both. I can hand the design to your team and review their work, or lead the build myself.",
        },
        {
          q: "Which stacks do you design for?",
          a: "Mostly Node.js/NestJS, Python/FastAPI and Java/Spring on the backend, React/Next.js and React Native on the frontend, PostgreSQL and AWS. I will tell you early if your stack is outside what I know well.",
        },
      ],
      relatedServices: ["microservices-event-driven", "architecture-review"],
      relatedProjects: ["xstrela-phynd", "monotelo"],
      keywords: ["HLD", "LLD", "system design", "API design", "architect for hire", "plan my app"],
    },
    {
      slug: "microservices-event-driven",
      category: "architecture",
      title: "Microservices & event-driven architecture",
      seoTitle: "Microservices & Event-Driven Architecture Consultant",
      icon: "server",
      summary:
        "Stop your app slowing down as it grows: event-driven microservices with Kafka, RabbitMQ or NATS, clear service boundaries and a safe migration plan.",
      plain:
        "When one big application gets slow or hard to change, I split it into smaller parts that pass messages to each other, so each part can grow on its own. If splitting is not worth it for you, I will say so.",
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
      steps: [
        { title: "Find the pain points", text: "We look at where the current system is slow, fragile or hard to change, and why." },
        { title: "Draw the boundaries", text: "I decide which parts should stand alone and which messages they send each other." },
        { title: "Plan the move", text: "A step-by-step migration, so the product keeps running while it changes." },
        { title: "Build the first services", text: "Optionally, I build the first services and the messaging backbone with your team." },
      ],
      outcomes: [
        { icon: "gauge", title: "Grows with demand", text: "Busy parts of the system can scale up without scaling everything." },
        { icon: "shield-check", title: "Failures stay contained", text: "One part having a problem does not take the whole product down." },
        { icon: "users", title: "Teams move independently", text: "Different teams can change their part without waiting on each other." },
      ],
      phases: [
        { label: "Assess the current system", duration: "Week 1" },
        { label: "Boundaries and events", duration: "Weeks 1-2" },
        { label: "Migration plan", duration: "Weeks 2-3" },
        { label: "Build", duration: "Scoped per phase" },
      ],
      glossary: [
        { term: "Microservices", meaning: "An application built as several small, separate programs instead of one large one." },
        { term: "Event-driven", meaning: "Parts of the system react to messages such as \"order placed\" instead of calling each other directly." },
        { term: "Message broker", meaning: "The post office that carries those messages between services. Kafka, RabbitMQ and NATS are examples." },
        { term: "Monolith", meaning: "An application built as one single program. Often the right start, harder to scale later." },
        { term: "CQRS", meaning: "Keeping the code that changes data separate from the code that reads it, so each can be tuned on its own." },
        { term: "Circuit breaker", meaning: "A safety switch that stops calling a failing service for a while, so the failure does not spread." },
      ],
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
      keywords: ["Kafka", "RabbitMQ", "NATS", "CQRS", "event sourcing", "monolith migration", "modular monolith", "slow app"],
    },
    {
      slug: "architecture-review",
      category: "architecture",
      title: "Architecture audit & code review",
      seoTitle: "Software Audit & Code Review for Startups",
      icon: "search",
      summary:
        "An independent software audit before launch, funding or a rewrite: a written report of architecture, code, security and cost risks, in fix order.",
      plain:
        "I audit your software the way a surveyor inspects a house before you buy it, ahead of an investment, a rewrite or scaling up. You get a plain report of what could break, what could cost you money and what to fix first.",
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
      steps: [
        { title: "Sign the NDA and share access", text: "Read access to your code and documents, after an NDA is signed." },
        { title: "Meet the people who know it", text: "A call with someone on your team, so I understand how the system is meant to work." },
        { title: "Review", text: "I go through the architecture, code, security and infrastructure and note every risk." },
        { title: "Report and walkthrough", text: "A written, ranked list of fixes, explained on a call with your team." },
      ],
      outcomes: [
        { icon: "shield-check", title: "Know your risks", text: "Find out what will break first, before your users or investors do." },
        { icon: "file-text", title: "A clear fix list", text: "Every issue ranked by impact and effort, with examples from your code." },
        { icon: "users", title: "An independent view", text: "A second opinion that does not depend on who wrote the code." },
      ],
      phases: [
        { label: "Access and NDA", duration: "Before we start" },
        { label: "Review", duration: "1-2 weeks" },
        { label: "Report and walkthrough", duration: "Final days" },
      ],
      glossary: [
        { term: "Architecture", meaning: "How a software system is split into parts and how those parts work together." },
        { term: "Scalability", meaning: "How well the software keeps working as users and data grow." },
        { term: "Due diligence", meaning: "The checks an investor or buyer runs on a company, often including its technology." },
        { term: "NDA", meaning: "Non-disclosure agreement: a contract that keeps your code and documents confidential." },
      ],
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
      keywords: ["audit", "software audit", "code audit", "technical due diligence", "due diligence", "code review", "technical review", "second opinion"],
    },

    // ── AI ───────────────────────────────────────────────────────────────────
    {
      slug: "rag-assistant-development",
      category: "ai",
      title: "AI chatbot & RAG knowledge base",
      seoTitle: "AI Chatbot Developer | RAG Knowledge Base",
      icon: "brain",
      summary:
        "An AI chatbot that answers from your own documents and shows its sources: RAG assistants on pgvector or Pinecone, with checks that keep answers accurate.",
      plain:
        "An AI assistant that reads your own documents, manuals or data and answers your customers' or staff's questions from them, showing where each answer came from instead of guessing.",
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
      steps: [
        { title: "Gather your documents", text: "We pick the documents and data the assistant should know, and who may see what." },
        { title: "Prepare and index", text: "I break the documents into searchable pieces so the assistant can find the right passage." },
        { title: "Build the assistant", text: "The assistant is connected to your website, app or internal tools." },
        { title: "Test answer quality", text: "A set of real questions measures how often answers are correct and properly sourced." },
        { title: "Launch and monitor", text: "It goes live with access control, guardrails and monitoring." },
      ],
      outcomes: [
        { icon: "users", title: "Fewer repeated questions", text: "Customers and staff find answers themselves, any time of day." },
        { icon: "file-text", title: "Answers you can check", text: "Each answer cites the document it came from." },
        { icon: "shield-check", title: "Your data stays private", text: "People only get answers from documents they are allowed to see." },
      ],
      phases: [
        { label: "Data and goals", duration: "Week 1" },
        { label: "Prototype", duration: "2-4 weeks" },
        { label: "Production", duration: "Scoped after pilot" },
      ],
      glossary: [
        { term: "RAG", meaning: "Retrieval-augmented generation: the AI first looks up relevant passages in your documents, then answers from them." },
        { term: "LLM", meaning: "Large language model: the AI engine behind tools like ChatGPT." },
        { term: "Embeddings", meaning: "A way of turning text into numbers so a computer can find passages with similar meaning." },
        { term: "Vector search", meaning: "Searching by meaning rather than exact words. pgvector and Pinecone are tools for it." },
        { term: "Grounding", meaning: "Checking that an answer is actually supported by the documents it cites." },
      ],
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
      keywords: ["RAG", "pgvector", "Pinecone", "LLM", "chatbot", "AI chatbot", "GenAI", "vector search", "knowledge base"],
    },
    {
      slug: "voice-ai-agents",
      category: "ai",
      title: "AI voice agents for business calls",
      seoTitle: "AI Voice Agent Developer for Business Calls",
      icon: "mic",
      summary:
        "AI voice agents that hold real phone conversations: LiveKit, Whisper and ElevenLabs pipelines that reply quickly, stay on topic and act on requests.",
      plain:
        "A voice assistant that talks with your callers in a natural voice, answers their questions from your own information and can carry out what they ask, such as looking something up.",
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
      steps: [
        { title: "Pick one call flow", text: "We choose one type of call to automate first and agree what a good call sounds like." },
        { title: "Build the voice pipeline", text: "Listening, understanding, deciding and speaking, tuned to reply without awkward pauses." },
        { title: "Connect your knowledge", text: "The agent answers from your information and uses your tools to act." },
        { title: "Test on real calls", text: "Speed and quality are measured against the targets we agreed." },
      ],
      outcomes: [
        { icon: "users", title: "Fewer routine calls for your team", text: "The agent takes repetitive conversations so people can focus on the rest." },
        { icon: "mic", title: "Feels like a real conversation", text: "Built for low delay, so callers are not left waiting for a reply." },
        { icon: "shield-check", title: "Stays on topic", text: "Guardrails keep it on script and protect callers' personal data." },
      ],
      phases: [
        { label: "Call flow design", duration: "Week 1" },
        { label: "Pilot build", duration: "Weeks 2-4" },
        { label: "Test on real calls", duration: "Weeks 4-5" },
      ],
      glossary: [
        { term: "Speech-to-text (STT)", meaning: "Turns what the caller says into text. Whisper is one such model." },
        { term: "Text-to-speech (TTS)", meaning: "Turns the agent's reply into a spoken voice. ElevenLabs is one such service." },
        { term: "Voice activity detection", meaning: "Notices when the caller starts and stops talking, so the agent knows when to reply (VAD)." },
        { term: "Latency", meaning: "The delay between the caller finishing and the agent replying." },
        { term: "LLM", meaning: "Large language model: the AI engine that understands the request and decides the reply." },
      ],
      faqs: [
        {
          q: "Can the agent work in languages other than English?",
          a: "Often yes, depending on the speech and voice models available for the language. The pilot tests it on your real calls.",
        },
      ],
      relatedServices: ["rag-assistant-development", "ai-guardrails-evals"],
      relatedProjects: ["isobot", "gice-voice-assistant"],
      keywords: ["voice bot", "AI phone assistant", "LiveKit", "Whisper", "ElevenLabs", "telemarketing", "speech"],
    },
    {
      slug: "agentic-ai-workflows",
      category: "ai",
      title: "Agentic AI workflows & LLM integration",
      seoTitle: "AI Automation & LLM Integration for Businesses",
      icon: "workflow",
      summary:
        "Automate multi-step work with AI agents that use your own tools: LangGraph, CrewAI and MCP workflows with clear limits and human approval steps.",
      plain:
        "AI that does more than chat. It carries out a series of tasks for you, such as reading a request, looking things up in your systems and drafting a reply, and asks a person to approve the key steps.",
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
      steps: [
        { title: "Pick a task to automate", text: "We choose repetitive, multi-step work where AI can save real time." },
        { title: "Design the steps and tools", text: "I define what the AI may do, which systems it may use and where it must stop and ask." },
        { title: "Build with checkpoints", text: "The workflow is built with retries and human approval at the steps that matter." },
        { title: "Test cost and quality", text: "A test suite checks the results, and a budget keeps running costs predictable." },
      ],
      outcomes: [
        { icon: "wrench", title: "Less manual work", text: "Repetitive steps run on their own, so your team spends time on judgement calls." },
        { icon: "users", title: "People stay in control", text: "Important actions wait for a person to approve them." },
        { icon: "wallet", title: "Costs you can predict", text: "Each workflow has a cost and speed budget agreed up front." },
      ],
      phases: [
        { label: "Choose the workflow", duration: "Week 1" },
        { label: "Build", duration: "1-4 weeks" },
        { label: "Evaluate and launch", duration: "Final week" },
      ],
      glossary: [
        { term: "AI agent", meaning: "An AI program that can take actions, such as searching or updating a record, not just write text." },
        { term: "LLM", meaning: "Large language model: the AI engine behind tools like ChatGPT." },
        { term: "MCP", meaning: "Model Context Protocol: a standard way to give AI models safe access to your tools and data." },
        { term: "Human-in-the-loop", meaning: "A step where a person reviews and approves what the AI is about to do." },
      ],
      faqs: [
        {
          q: "What is MCP and do I need it?",
          a: "The Model Context Protocol is a standard way to give models access to your tools and data. You need it when several AI clients should use the same tools; otherwise a direct integration may be simpler.",
        },
      ],
      relatedServices: ["rag-assistant-development", "ai-assisted-development-setup"],
      relatedProjects: ["isobot"],
      keywords: ["agents", "AI automation", "LangGraph", "CrewAI", "MCP", "A2A", "automation", "LLM integration"],
    },
    {
      slug: "ai-guardrails-evals",
      category: "ai",
      title: "LLM guardrails & evaluation",
      seoTitle: "LLM Guardrails & AI Evals for Production",
      icon: "shield-check",
      summary:
        "Make sure your AI feature is safe and stops making things up: prompt-injection defences, PII redaction, grounding checks and evals that catch regressions.",
      plain:
        "Safety checks around your AI feature, so it does not leak private data, cannot be tricked into misbehaving and does not invent answers, plus tests that warn you if a change makes it worse.",
      description: [
        "An LLM feature in production needs layers of protection: checks on what goes in (prompt injection, jailbreaks, abuse and intent filtering), on who may see what (retrieval RBAC and similarity thresholds) and on what comes out (citations, grounding, faithfulness and schema validation).",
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
      steps: [
        { title: "Review the risks", text: "I test how your AI feature could leak data, be misused or give wrong answers." },
        { title: "Add input and output checks", text: "Filters on what users send in and on what the AI sends back." },
        { title: "Build the test suite", text: "A set of tests with pass or fail thresholds, run on every change." },
        { title: "Monitor in production", text: "Alerts show when guardrails are triggered, so you see problems early." },
      ],
      outcomes: [
        { icon: "shield-check", title: "Private data stays private", text: "Personal details are removed and users only see what they are allowed to." },
        { icon: "file-text", title: "Fewer made-up answers", text: "Answers are checked against their sources before they reach the user." },
        { icon: "gauge", title: "Changes you can trust", text: "Tests catch it when an update makes the AI worse." },
      ],
      phases: [
        { label: "Assessment", duration: "About 1 week" },
        { label: "Implementation", duration: "Scoped after review" },
      ],
      glossary: [
        { term: "Guardrails", meaning: "Automatic checks that keep an AI feature within safe, agreed limits." },
        { term: "Prompt injection", meaning: "A trick where someone hides instructions in text to make the AI ignore its rules." },
        { term: "Jailbreak", meaning: "An attempt to talk the AI into doing something it should refuse." },
        { term: "PII", meaning: "Personally identifiable information, such as names, emails and account numbers." },
        { term: "Evals", meaning: "Repeatable tests that score the AI's answers, so quality can be measured over time." },
        { term: "Grounding", meaning: "Checking that an answer is actually supported by the source it cites." },
      ],
      faqs: [
        {
          q: "Do guardrails slow responses down?",
          a: "Some checks add latency, so they are layered: cheap checks on every request, heavier ones only where the risk justifies them.",
        },
      ],
      relatedServices: ["rag-assistant-development", "voice-ai-agents"],
      relatedProjects: ["gice-voice-assistant"],
      keywords: ["prompt injection", "jailbreak", "PII", "AI safety", "evals", "hallucination"],
    },
    {
      slug: "ai-assisted-development-setup",
      category: "ai",
      title: "AI-assisted development workflow setup",
      seoTitle: "AI-Assisted Development Workflow Setup",
      icon: "code",
      summary:
        "Help your developers use AI coding tools safely: a Claude Code workflow from requirements to tests, docs and deployment, with review gates built in.",
      plain:
        "I set up AI coding assistants so your developers get more done, while every change is still tested and reviewed by a person before it goes live.",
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
      steps: [
        { title: "Learn your process", text: "How your team plans, builds, reviews and releases today." },
        { title: "Configure the workflow", text: "AI agents and instructions set up in your code repositories to follow that process." },
        { title: "Add quality gates", text: "Automatic tests, linting and review steps that every change must pass." },
        { title: "Train the team", text: "A hand-over session so everyone knows how to use it well." },
      ],
      outcomes: [
        { icon: "rocket", title: "Faster delivery", text: "Routine work is automated; this pipeline helped ship an auto-scheduler to production in 7 days." },
        { icon: "shield-check", title: "Quality stays high", text: "A person still reviews every change that ships." },
        { icon: "users", title: "One way of working", text: "The whole team uses AI the same, predictable way." },
      ],
      phases: [
        { label: "Process review", duration: "Week 1" },
        { label: "Setup in one repository", duration: "1-2 weeks" },
        { label: "Hand-over session", duration: "Final days" },
      ],
      glossary: [
        { term: "Claude Code", meaning: "An AI coding assistant from Anthropic that can read, write and test code in your projects." },
        { term: "SDLC", meaning: "Software development life cycle: the steps from idea to released software." },
        { term: "Quality gate", meaning: "An automatic check a change must pass before it can move on, such as the tests passing." },
      ],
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
      seoTitle: "Smart Contract & dApp Developer for Hire",
      icon: "globe",
      summary:
        "Hire a smart contract developer to build your crypto app: Solana and EVM contracts, a wallet-connected frontend and the off-chain services around them.",
      plain:
        "I build apps that run on a blockchain: the self-running agreements (smart contracts) that hold and move value, plus the website or app people use with their crypto wallet.",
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
      steps: [
        { title: "Define the rules", text: "What the app must do with users' money or points, written down in plain terms." },
        { title: "Design contracts and services", text: "Which rules live on the blockchain and which run on ordinary servers." },
        { title: "Build and test", text: "Contracts, services and the app built together, with automated tests." },
        { title: "Prepare for audit and launch", text: "Everything ready for an independent security audit, then the launch." },
      ],
      outcomes: [
        { icon: "shield-check", title: "Rules enforced by code", text: "Payouts and escrow follow the contract, not someone's manual step." },
        { icon: "layers", title: "A complete product", text: "Contracts, data services and the user-facing app built to fit together." },
        { icon: "search", title: "Ready for an audit", text: "Tests and documentation that make an external security review faster." },
      ],
      phases: [
        { label: "Design", duration: "1-2 weeks" },
        { label: "Build and test", duration: "3-8 weeks" },
        { label: "Audit prep and launch", duration: "1-2 weeks" },
      ],
      glossary: [
        { term: "Smart contract", meaning: "A program stored on a blockchain that runs exactly as written, for example to hold funds until conditions are met." },
        { term: "dApp", meaning: "Decentralised app: an app whose core logic runs on a blockchain." },
        { term: "EVM", meaning: "Ethereum Virtual Machine: the system Ethereum and compatible chains such as Polygon use to run contracts." },
        { term: "Off-chain", meaning: "Parts of the product that run on normal servers rather than on the blockchain." },
        { term: "Escrow", meaning: "Holding funds safely until agreed conditions are met." },
        { term: "Mainnet", meaning: "The live blockchain where real money is used, as opposed to a test network." },
      ],
      faqs: [
        {
          q: "Do you audit smart contracts?",
          a: "I build with tests and review in mind, but recommend an independent audit firm before mainnet for anything holding user funds.",
        },
      ],
      relatedServices: ["tokenomics-design", "crypto-wallet-development"],
      relatedProjects: ["football-fantasy", "xstrela-phynd"],
      keywords: ["Solana", "Ethereum", "EVM", "smart contracts", "Solidity", "Web3", "escrow", "crypto app"],
    },
    {
      slug: "tokenomics-design",
      category: "web3",
      title: "Tokenomics design & token launch",
      seoTitle: "Tokenomics Design & Token Launch Consultant",
      icon: "coins",
      summary:
        "Plan a crypto token that works with real users: supply, emission, incentives and utility, through to an ERC-20 launch and DeFi integration.",
      plain:
        "If you are creating your own crypto token, I help you decide how many exist, who gets them and when, and why people would want to use them. Then, if you want, I build and launch it.",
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
      steps: [
        { title: "Clarify the token's purpose", text: "What the token is for, and why your users would want to hold or use it." },
        { title: "Model supply and incentives", text: "How many tokens, how they are released over time and who receives them." },
        { title: "Write the token plan", text: "The model documented so your team, partners and advisers can review it." },
        { title: "Build and launch", text: "Optionally, the token contract, the launch and its exchange integrations." },
      ],
      outcomes: [
        { icon: "coins", title: "A token with a clear purpose", text: "Utility and incentives designed around how people really use your product." },
        { icon: "file-text", title: "Rules written down", text: "Supply, release schedule and allocation documented in one place." },
        { icon: "rocket", title: "A launch plan", text: "Contract, launch and integrations planned step by step." },
      ],
      phases: [
        { label: "Purpose and research", duration: "Week 1" },
        { label: "Token model", duration: "1-3 weeks" },
        { label: "Launch", duration: "Scoped separately" },
      ],
      glossary: [
        { term: "Tokenomics", meaning: "The economics of a token: how many exist, how they are released and what they are used for." },
        { term: "ERC-20", meaning: "The common standard for tokens on Ethereum and compatible chains." },
        { term: "Emission schedule", meaning: "The timetable for releasing new tokens." },
        { term: "Vesting", meaning: "Releasing tokens to a person gradually over time instead of all at once." },
        { term: "DeFi", meaning: "Decentralised finance: financial services such as swaps and lending that run on smart contracts." },
        { term: "DEX", meaning: "Decentralised exchange, such as SushiSwap, where tokens are swapped without a middleman." },
      ],
      faqs: [
        {
          q: "Do you give legal or investment advice?",
          a: "No. I design the technical and economic model; token launches need advice from lawyers in your jurisdictions.",
        },
      ],
      relatedServices: ["smart-contract-dapp-development", "crypto-wallet-development"],
      relatedProjects: ["gice-wallet"],
      keywords: ["token", "create a crypto token", "ERC-20", "DeFi", "token economics", "emission", "incentives"],
    },
    {
      slug: "crypto-wallet-development",
      category: "web3",
      title: "Crypto wallet development",
      seoTitle: "Custom Crypto Wallet Development",
      icon: "wallet",
      summary:
        "A secure crypto wallet app for iPhone and Android: non-custodial or hybrid keys, multi-chain support, token swaps and on/off-ramp integration.",
      plain:
        "A mobile app your users can use to hold, send and swap crypto safely, under your brand, built for iPhone and Android from one codebase.",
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
      steps: [
        { title: "Choose the security model", text: "Who holds the keys, how users recover access and what regulation applies." },
        { title: "Design the wallet", text: "Key management, supported chains, swaps and buying or selling crypto." },
        { title: "Build the app", text: "One React Native app for iPhone and Android, connected to the chains you need." },
        { title: "Security review and release", text: "A security review, then release to the App Store and Google Play." },
      ],
      outcomes: [
        { icon: "shield-check", title: "Funds kept secure", text: "Key management designed first, not added at the end." },
        { icon: "smartphone", title: "One app, both stores", text: "iPhone and Android from a single codebase." },
        { icon: "globe", title: "Works across chains", text: "Support for several blockchains, such as Ethereum and Polygon." },
      ],
      phases: [
        { label: "Architecture and keys", duration: "First weeks" },
        { label: "App build", duration: "Most of the project" },
        { label: "Review and store release", duration: "Final weeks" },
      ],
      glossary: [
        { term: "Non-custodial", meaning: "Only the user holds the keys to their funds; no company can move them." },
        { term: "Hybrid wallet", meaning: "Keys are protected with help from a secure service, trading some control for easier recovery." },
        { term: "KMS", meaning: "Key management service: secure cloud storage for cryptographic keys." },
        { term: "On/off-ramp", meaning: "Buying crypto with normal money, or selling it back." },
        { term: "Multi-chain", meaning: "Working with more than one blockchain in the same app." },
        { term: "L1 / L2", meaning: "A main blockchain (layer 1, such as Ethereum) and a faster, cheaper network built on it (layer 2, such as Polygon)." },
      ],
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
      seoTitle: "Blockchain Traceability for Supply Chains",
      icon: "database",
      summary:
        "Prove where your goods have been and that records were never changed: tamper-proof audit trails on Hedera, with IoT shipment tracking.",
      plain:
        "A record of every step your goods or documents go through, stored so that nobody can quietly change it later. Useful for audits, compliance and showing customers where products come from.",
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
      steps: [
        { title: "Pick one record type", text: "We start with the document or event that matters most, such as a shipping record." },
        { title: "Design the trail", text: "What is recorded, when, by whom, and how anyone can verify it." },
        { title: "Build a proof of concept", text: "A working version that anchors real records and connects your tracking data." },
        { title: "Scale to your workflows", text: "The platform extended to your other documents, partners and data feeds." },
      ],
      outcomes: [
        { icon: "shield-check", title: "Records nobody can alter", text: "Any change to a record after the fact can be detected." },
        { icon: "file-text", title: "Easier audits", text: "Compliance documents are created and kept automatically." },
        { icon: "globe", title: "Live tracking", text: "Shipment data from sensors and partner feeds in one place." },
      ],
      phases: [
        { label: "Scoping", duration: "Week 1" },
        { label: "Proof of concept", duration: "3-6 weeks" },
        { label: "Platform build", duration: "Scoped after PoC" },
      ],
      glossary: [
        { term: "Hedera Hashgraph", meaning: "A public network, similar to a blockchain, with low, predictable fees and fast confirmation." },
        { term: "Anchoring", meaning: "Storing a fingerprint of a document on the network, so any later change to it can be detected." },
        { term: "Audit trail", meaning: "A complete, time-stamped history of who did what and when." },
        { term: "IoT", meaning: "Internet of Things: sensors and devices, such as shipment trackers, that send data automatically." },
        { term: "Proof of concept (PoC)", meaning: "A small working version that proves the idea before a full build." },
      ],
      faqs: [
        {
          q: "Why Hedera?",
          a: "Predictable low fees and fast finality suit high-volume record anchoring. Other chains are possible if your partners require them.",
        },
      ],
      relatedServices: ["software-architecture-design", "smart-contract-dapp-development"],
      relatedProjects: ["tinium-hazmat"],
      keywords: ["Hedera", "supply chain", "audit trail", "IoT", "compliance", "traceability", "product tracking"],
    },

    // ── Product builds ───────────────────────────────────────────────────────
    {
      slug: "mvp-development",
      category: "product",
      title: "MVP & full-stack product development",
      seoTitle: "MVP & Full-Stack App Development for Startups",
      icon: "rocket",
      summary:
        "Turn your idea into a launched app: an MVP with a Next.js web app, NestJS or FastAPI backend, PostgreSQL and AWS, built to grow without a rewrite.",
      plain:
        "You have an idea for an app or online product. I help you choose the features that matter most, then design, build and launch a first version that real customers can use.",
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
      steps: [
        { title: "Shape the idea", text: "We talk through your idea, your customers and what the first version must prove." },
        { title: "Plan the features", text: "A short, agreed feature list and a technical plan that leaves room to grow." },
        { title: "Build in short rounds", text: "You see and try working parts regularly, not only at the end." },
        { title: "Launch", text: "The app goes live with the logins, payments or other integrations it needs." },
        { title: "Support or hand over", text: "I stay on for improvements, or hand over to your team with documentation." },
      ],
      outcomes: [
        { icon: "rocket", title: "A real product in users' hands", text: "Launched and ready to test with real customers or investors." },
        { icon: "code", title: "You own the code", text: "The code lives in your own repositories from day one." },
        { icon: "gauge", title: "Built to grow", text: "Foundations chosen so the next version does not need a rewrite." },
      ],
      phases: [
        { label: "Scope and plan", duration: "1-2 weeks" },
        { label: "Build", duration: "4-8 weeks" },
        { label: "Launch", duration: "Final week" },
      ],
      glossary: [
        { term: "MVP", meaning: "Minimum viable product: the smallest version of your product that real customers can use." },
        { term: "Full-stack", meaning: "Covering every layer of an app: what users see, the server behind it and the database." },
        { term: "Backend", meaning: "The server side of an app that stores data and runs the business rules." },
        { term: "Frontend", meaning: "The part of an app users see and click on." },
        { term: "CI/CD", meaning: "Automatic testing and publishing of every change to the app." },
      ],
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
      keywords: ["MVP", "startup", "build my app", "Next.js", "NestJS", "full-stack", "web app"],
    },
    {
      slug: "mobile-app-development",
      category: "product",
      title: "React Native mobile app development",
      seoTitle: "React Native Mobile App Developer for Hire",
      icon: "smartphone",
      summary:
        "One app for iPhone and Android: React Native with Expo Router, a secure backend, push notifications and App Store and Google Play releases.",
      plain:
        "One mobile app that works on both iPhone and Android, built once instead of twice, and published to the App Store and Google Play for you.",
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
      steps: [
        { title: "Plan screens and flows", text: "We agree the main screens and what users must be able to do." },
        { title: "Build the app", text: "One React Native codebase for both platforms." },
        { title: "Connect the backend", text: "Logins, data, payments and push notifications wired to a secure server." },
        { title: "Release to the stores", text: "Store listings, reviews and release to the App Store and Google Play." },
      ],
      outcomes: [
        { icon: "smartphone", title: "Both platforms at once", text: "iPhone and Android users get the same app from one codebase." },
        { icon: "wrench", title: "Less to maintain", text: "One codebase to update instead of two separate apps." },
        { icon: "rocket", title: "Published for you", text: "The store release process is handled end to end." },
      ],
      phases: [
        { label: "Plan and design", duration: "1-2 weeks" },
        { label: "Build", duration: "6-10 weeks" },
        { label: "Store release", duration: "1-2 weeks" },
      ],
      glossary: [
        { term: "React Native", meaning: "A way to build one mobile app that runs on both iPhone and Android." },
        { term: "Expo Router", meaning: "A tool that organises the screens and navigation of a React Native app." },
        { term: "Push notifications", meaning: "Messages that appear on a user's phone even when the app is closed." },
        { term: "Backend", meaning: "The server side of an app that stores data and runs the business rules." },
      ],
      faqs: [
        {
          q: "Is React Native fast enough?",
          a: "For most business, finance and content apps, yes. Heavy 3D or real-time graphics may need native modules.",
        },
      ],
      relatedServices: ["mvp-development", "crypto-wallet-development"],
      relatedProjects: ["gice-wallet", "monotelo"],
      keywords: ["React Native", "Expo", "iOS", "Android", "iPhone app", "mobile app"],
    },
    {
      slug: "marketplace-ecommerce-development",
      category: "product",
      title: "Marketplace & e-commerce development",
      seoTitle: "Marketplace & E-commerce Development",
      icon: "users",
      summary:
        "Build an online store or marketplace that takes payments reliably: NestJS and PostgreSQL, Stripe checkout, coupons, gift cards and data migration.",
      plain:
        "A website where you, or many sellers, can list products and customers can buy them safely, with payments, discount codes and gift cards that just work.",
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
      steps: [
        { title: "Map buyers, sellers and payments", text: "Who sells, who buys, how money flows and what can go wrong." },
        { title: "Design the platform", text: "Data model, payments and integrations planned before building." },
        { title: "Build checkout and storefront", text: "The store, the admin area and a checkout that never charges twice." },
        { title: "Migrate and go live", text: "Products, users and orders moved from your old platform, then the switch-over." },
      ],
      outcomes: [
        { icon: "wallet", title: "Payments you can trust", text: "Stripe payments with retries, so orders are not lost or charged twice." },
        { icon: "gauge", title: "Room to grow", text: "Built for your own rules once an off-the-shelf store is too limiting." },
        { icon: "shield-check", title: "Switch without losing sales", text: "A migration plan that keeps your store selling during the move." },
      ],
      phases: [
        { label: "Plan", duration: "1-2 weeks" },
        { label: "Build", duration: "4-12 weeks" },
        { label: "Migration and launch", duration: "1-2 weeks" },
      ],
      glossary: [
        { term: "Marketplace", meaning: "A platform where many sellers offer products to many buyers." },
        { term: "Stripe", meaning: "A widely used online payment service." },
        { term: "Webhook", meaning: "An automatic message one system sends another when something happens, such as a payment succeeding." },
        { term: "Data migration", meaning: "Moving your existing products, customers and orders to the new platform." },
      ],
      faqs: [
        {
          q: "Can you migrate from my current platform?",
          a: "Yes. The migration plan covers products, users and orders, and how to switch over without losing sales.",
        },
      ],
      relatedServices: ["mvp-development", "cloud-architecture-scaling"],
      relatedProjects: ["arkade-gg"],
      keywords: ["marketplace", "e-commerce", "online store", "Stripe", "payments", "checkout"],
    },

    // ── Cloud & DevOps ───────────────────────────────────────────────────────
    {
      slug: "aws-cost-optimisation",
      category: "cloud",
      title: "AWS cost optimisation",
      seoTitle: "AWS Cost Optimisation Consultant | Lower Bills",
      icon: "wallet",
      summary:
        "Reduce your AWS bill without breaking anything: right-sizing, caching, architecture changes and retention policies. On GICE, AWS spend fell about 50%.",
      plain:
        "I find out where your cloud money goes and cut what you do not need, without making your app slower or less reliable. You see the expected savings before anything changes.",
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
      steps: [
        { title: "Share your billing data", text: "Read-only access to your AWS account and bills." },
        { title: "Break down the bill", text: "Where each dollar goes, by service and by workload." },
        { title: "Rank the savings", text: "A plan of changes, each with its estimated saving, effort and risk." },
        { title: "Make the changes", text: "Optionally, I implement the agreed changes with your team." },
        { title: "Compare before and after", text: "A report showing what changed in the bill." },
      ],
      outcomes: [
        { icon: "wallet", title: "A smaller monthly bill", text: "Savings found and estimated before anything is touched." },
        { icon: "shield-check", title: "No loss of reliability", text: "Changes are chosen so the app stays as fast and available as before." },
        { icon: "search", title: "Know where money goes", text: "A clear breakdown you can use for budgets and planning." },
      ],
      phases: [
        { label: "Cost review", duration: "1-2 weeks" },
        { label: "Changes", duration: "Scoped after review" },
      ],
      glossary: [
        { term: "AWS", meaning: "Amazon Web Services: the cloud platform many apps run on, billed monthly by usage." },
        { term: "Right-sizing", meaning: "Matching servers and databases to what you actually use, instead of paying for spare capacity." },
        { term: "Caching", meaning: "Keeping copies of frequently used data close at hand, so it is not fetched or computed again." },
        { term: "Retention policy", meaning: "Rules for how long logs and data are kept before they are deleted or archived." },
      ],
      faqs: [
        {
          q: "How much can I save?",
          a: "It depends on how the system was built. The review estimates savings per change before anything is touched.",
        },
      ],
      relatedServices: ["cloud-architecture-scaling", "architecture-review"],
      relatedProjects: ["gice-wallet"],
      keywords: ["AWS", "cloud cost", "reduce AWS bill", "FinOps", "right-sizing", "cost reduction"],
    },
    {
      slug: "cloud-architecture-scaling",
      category: "cloud",
      title: "Cloud architecture & scalability",
      seoTitle: "Cloud Architecture & Scalability Consultant",
      icon: "cloud",
      summary:
        "Keep your app online when traffic grows: AWS architecture with Multi-AZ, scaling, caching and monitoring, designed for 99.99% availability targets.",
      plain:
        "I design how your app runs in the cloud so it stays online and fast when many people use it at once, and so your team is alerted quickly when something goes wrong.",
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
      steps: [
        { title: "Find the limits", text: "Where the current setup slows down or fails under load." },
        { title: "Design the target", text: "The cloud architecture and the scaling and failover plan." },
        { title: "Build it as code", text: "Infrastructure written as code, so it can be rebuilt the same way every time." },
        { title: "Load test", text: "Simulated traffic shows the system holds up before real users arrive." },
      ],
      outcomes: [
        { icon: "gauge", title: "Stays up at peak", text: "Designed to handle busy periods without crashing." },
        { icon: "search", title: "Problems spotted fast", text: "Metrics, logs and alerts show what is wrong and where." },
        { icon: "server", title: "A repeatable setup", text: "The whole environment can be recreated from code." },
      ],
      phases: [
        { label: "Assess", duration: "Week 1" },
        { label: "Target design", duration: "Weeks 2-3" },
        { label: "Implementation", duration: "Scoped after design" },
      ],
      glossary: [
        { term: "Availability", meaning: "The share of time a system is up. 99.99% means under an hour of downtime a year." },
        { term: "Multi-AZ", meaning: "Running copies of your app in several separate AWS data centres, so one failure does not take it down." },
        { term: "Horizontal scaling", meaning: "Handling more traffic by adding more servers rather than making one server bigger." },
        { term: "Observability", meaning: "Metrics, logs and traces that show what a running system is doing." },
        { term: "Infrastructure as code", meaning: "Describing servers and networks in files (for example with Terraform) instead of setting them up by hand." },
        { term: "p95 latency", meaning: "The response time that 95 out of 100 requests beat." },
      ],
      faqs: [
        {
          q: "Do you work with clouds other than AWS?",
          a: "AWS and Firebase are where I have production experience. For other clouds I will say upfront what I can and cannot cover.",
        },
      ],
      relatedServices: ["microservices-event-driven", "ci-cd-devops-setup"],
      relatedProjects: ["xstrela-phynd"],
      keywords: ["AWS", "high availability", "Multi-AZ", "scaling", "app crashes under traffic", "observability", "Terraform"],
    },
    {
      slug: "ci-cd-devops-setup",
      category: "cloud",
      title: "CI/CD & DevOps setup",
      seoTitle: "CI/CD & DevOps Consultant for Startups",
      icon: "git-branch",
      summary:
        "Release your app automatically and safely: CI/CD pipelines with tests and checks, Docker and Kubernetes deployments and Terraform infrastructure as code.",
      plain:
        "Every time your developers finish a change, it is checked and published automatically, so releases become routine instead of a stressful manual job.",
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
      steps: [
        { title: "Review how you ship today", text: "How code gets from a developer's laptop to your users now." },
        { title: "Automate build and tests", text: "Every change is built, tested and checked automatically." },
        { title: "Automate releases", text: "Approved changes go to staging and then production without manual steps." },
        { title: "Hand over the runbook", text: "Written instructions so your team can run and fix the pipeline." },
      ],
      outcomes: [
        { icon: "rocket", title: "Routine releases", text: "Shipping a change becomes a button press, not an event." },
        { icon: "shield-check", title: "Fewer mistakes", text: "Automatic checks catch problems before users see them." },
        { icon: "server", title: "The same setup every time", text: "Environments are defined in code, not rebuilt by hand." },
      ],
      phases: [
        { label: "Review", duration: "First days" },
        { label: "Pipeline build", duration: "1-3 weeks" },
        { label: "Hand-over", duration: "Final days" },
      ],
      glossary: [
        { term: "CI/CD", meaning: "Continuous integration and delivery: automatically testing and releasing every change." },
        { term: "DevOps", meaning: "Practices that make building, releasing and running software one smooth process." },
        { term: "Docker", meaning: "Packages an app with everything it needs, so it runs the same everywhere." },
        { term: "Kubernetes", meaning: "A system that runs and manages many Docker containers across servers." },
        { term: "Terraform", meaning: "A tool for describing cloud infrastructure in code." },
        { term: "Runbook", meaning: "Step-by-step instructions for running and fixing a system." },
      ],
      faqs: [
        {
          q: "Do I need Kubernetes?",
          a: "Often not. Many products run well on managed services; Kubernetes is worth it when you have many services and the team to run it.",
        },
      ],
      relatedServices: ["cloud-architecture-scaling", "ai-assisted-development-setup"],
      relatedProjects: ["simple-buddy-pos"],
      keywords: ["CI/CD", "DevOps", "automatic releases", "Docker", "Kubernetes", "Terraform", "GitHub Actions"],
    },

    // ── Career & training ────────────────────────────────────────────────────
    {
      slug: "system-design-mentoring",
      category: "career",
      title: "System design mentoring",
      seoTitle: "System Design Mentoring for Engineers",
      icon: "graduation-cap",
      summary:
        "Prepare for system design interviews and senior roles: one-to-one mentoring for software engineers, built on real production systems.",
      plain:
        "One-to-one sessions for software engineers who want to get better at designing large systems, whether for a promotion, a new role or an interview.",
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
      steps: [
        { title: "Set your goal", text: "A first session to agree what you want to reach and by when." },
        { title: "Regular sessions", text: "We work through real design problems together, weekly or fortnightly." },
        { title: "Exercises between sessions", text: "Design tasks you complete on your own, with written feedback." },
        { title: "Review progress", text: "We check progress against your plan and adjust it." },
      ],
      outcomes: [
        { icon: "mic", title: "Explain designs clearly", text: "Practise talking through trade-offs the way interviews and design reviews expect." },
        { icon: "file-text", title: "A plan for your goals", text: "A learning plan matched to the role you are aiming for." },
        { icon: "brain", title: "Real-world judgement", text: "Lessons drawn from systems that run in production, not only textbook answers." },
      ],
      phases: [
        { label: "Goal-setting", duration: "First session" },
        { label: "Mentoring sessions", duration: "Every 1-2 weeks" },
        { label: "Progress review", duration: "Along the way" },
      ],
      glossary: [
        { term: "System design", meaning: "Planning how a large software system is structured so it is reliable, fast and maintainable." },
        { term: "Trade-off", meaning: "Choosing one benefit at the cost of another, such as speed versus cost." },
      ],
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
      seoTitle: "Tech Lead Coaching for Engineering Teams",
      icon: "users",
      summary:
        "Coaching for new tech leads: planning, estimates, code reviews, stakeholder communication and owning delivery from start to finish.",
      plain:
        "Coaching for engineers who have just become team leads, so they learn to plan work, give useful reviews and keep clients and managers informed.",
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
      steps: [
        { title: "Pick the challenge", text: "We start with the leadership problem you are facing right now." },
        { title: "Regular coaching", text: "Sessions weekly or fortnightly, at your pace." },
        { title: "Practise on real work", text: "I review your actual plans, estimates and documents." },
        { title: "Build your toolkit", text: "Templates for planning, estimates and decisions you keep using." },
      ],
      outcomes: [
        { icon: "file-text", title: "Better plans and estimates", text: "Estimates and plans your team and stakeholders can rely on." },
        { icon: "users", title: "Clearer communication", text: "Updates and decisions that clients and managers understand." },
        { icon: "wrench", title: "Reusable templates", text: "Practical tools you apply straight away to your own projects." },
      ],
      phases: [
        { label: "First session", duration: "Session 1" },
        { label: "Coaching", duration: "Every 1-2 weeks" },
      ],
      glossary: [
        { term: "Tech lead", meaning: "The engineer responsible for a team's technical decisions and delivery." },
        { term: "Stakeholder", meaning: "Anyone with an interest in the project, such as clients, managers or other teams." },
        { term: "Decision record", meaning: "A short document explaining a technical decision and why it was made." },
      ],
      faqs: [
        {
          q: "Can my company pay for this?",
          a: "Yes. I can invoice your company directly.",
        },
      ],
      relatedServices: ["system-design-mentoring", "team-workshops"],
      relatedProjects: [],
      keywords: ["tech lead", "leadership", "engineering manager", "coaching", "estimation"],
    },
    {
      slug: "team-workshops",
      category: "career",
      title: "Engineering team workshops",
      seoTitle: "AI & Engineering Workshops for Teams",
      icon: "graduation-cap",
      summary:
        "Hands-on remote workshops for engineering teams on system design, event-driven architecture, production RAG and AI-assisted development.",
      plain:
        "Practical training sessions for your development team, built around your own systems where possible, on designing software well and using AI tools safely.",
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
      steps: [
        { title: "Choose the topic", text: "System design, event-driven architecture, production AI or AI-assisted development." },
        { title: "Tailor it to your team", text: "Examples and exercises based on your own systems where possible." },
        { title: "Run the workshop", text: "A hands-on, remote session for your team." },
        { title: "Follow-up Q&A", text: "A later session to answer questions that come up in practice." },
      ],
      outcomes: [
        { icon: "wrench", title: "Skills used straight away", text: "Exercises built on real problems your team recognises." },
        { icon: "users", title: "A shared language", text: "Everyone leaves with the same concepts and vocabulary." },
        { icon: "file-text", title: "Materials to keep", text: "Exercises and materials stay with your team." },
      ],
      phases: [
        { label: "Planning", duration: "2-4 weeks ahead" },
        { label: "Workshop", duration: "Half a day" },
        { label: "Follow-up Q&A", duration: "Afterwards" },
      ],
      glossary: [
        { term: "RAG", meaning: "Retrieval-augmented generation: AI that answers from your own documents." },
        { term: "Event-driven architecture", meaning: "A design where parts of a system react to messages instead of calling each other directly." },
        { term: "Claude Code", meaning: "An AI coding assistant from Anthropic." },
      ],
      faqs: [
        {
          q: "Are workshops remote?",
          a: "Yes, they are run remotely.",
        },
      ],
      relatedServices: ["ai-assisted-development-setup", "system-design-mentoring"],
      relatedProjects: [],
      keywords: ["training", "workshop", "team training", "AI training", "upskilling"],
    },
  ],
  goals: [
    {
      id: "build-an-app",
      label: "Build a new app or website",
      text: "Turn an idea into a web app, mobile app or online store that customers can use.",
      icon: "rocket",
      services: ["mvp-development", "mobile-app-development", "marketplace-ecommerce-development"],
    },
    {
      id: "add-ai",
      label: "Add AI to my business",
      text: "A chatbot that knows your documents, a voice assistant for calls, or AI that handles routine tasks.",
      icon: "brain",
      services: ["rag-assistant-development", "voice-ai-agents", "agentic-ai-workflows"],
    },
    {
      id: "safe-ai",
      label: "Make sure my AI is safe and accurate",
      text: "Stop an AI feature from leaking data or making things up, and help your developers use AI tools safely.",
      icon: "shield-check",
      services: ["ai-guardrails-evals", "ai-assisted-development-setup"],
    },
    {
      id: "plan-or-fix-software",
      label: "Plan or fix my software's foundations",
      text: "Get a clear plan before building, a second opinion on existing code, or help when the app slows down.",
      icon: "layers",
      services: ["software-architecture-design", "architecture-review", "microservices-event-driven"],
    },
    {
      id: "cloud-costs-and-outages",
      label: "Lower my cloud bill or stop outages",
      text: "Pay less for hosting, stay online when traffic grows and release updates without stress.",
      icon: "cloud",
      services: ["aws-cost-optimisation", "cloud-architecture-scaling", "ci-cd-devops-setup"],
    },
    {
      id: "crypto-blockchain",
      label: "Launch a crypto or blockchain product",
      text: "Smart contracts, your own token or wallet, or tamper-proof records for your supply chain.",
      icon: "coins",
      services: [
        "smart-contract-dapp-development",
        "tokenomics-design",
        "crypto-wallet-development",
        "blockchain-traceability",
      ],
    },
    {
      id: "grow-skills",
      label: "Grow my skills or my team's",
      text: "One-to-one mentoring, coaching for new team leads, or hands-on workshops for your engineers.",
      icon: "graduation-cap",
      services: ["system-design-mentoring", "tech-lead-coaching", "team-workshops"],
    },
  ],
  workProcess: [
    {
      title: "Tell me what you need",
      text: "Fill in the quote form or book a call. Plain words are fine; you do not need a technical brief.",
    },
    {
      title: "We talk it through",
      text: "A call to understand your goals, your users and your deadline, and to agree what success looks like.",
    },
    {
      title: "You get a clear proposal",
      text: "Scope, timeline and price in writing, so you know what you are getting before any work starts.",
    },
    {
      title: "I build and keep you updated",
      text: "Work happens in small steps you can see and try, with regular updates in plain language.",
    },
    {
      title: "Launch and hand-over",
      text: "Your project goes live with documentation and a walkthrough, and I can stay on for support.",
    },
  ],
  hubFaqs: [
    {
      q: "I'm not technical. Can I still work with you?",
      a: "Yes. Describe the problem in your own words and I will explain the options in plain language. Each service page also has a short plain-English summary.",
    },
    {
      q: "Which service should I choose?",
      a: "Start with the goal closest to yours above. If none fits, pick \"Other / not sure\" in the quote form and describe what you want to achieve; I will suggest the right fit.",
    },
    {
      q: "How much does a project cost?",
      a: "Every project is quoted after we talk, because the price depends on scope. Send a request with your budget range and you get a written quote.",
    },
    {
      q: "Do you work with clients outside India?",
      a: "Yes. I work remotely from India with clients worldwide, and plan overlap hours with your team.",
    },
    {
      q: "Who owns the code?",
      a: "You do. The code lives in your repositories from day one.",
    },
    {
      q: "Will you sign an NDA?",
      a: "Yes, before any code or documents are shared.",
    },
  ],
});

export const categories: ServiceCategory[] = catalogue.categories;
export const services: Service[] = catalogue.services;
export const goals: ServiceGoal[] = catalogue.goals;
export const workProcess: ServiceStep[] = catalogue.workProcess;
export const hubFaqs: ServiceFaq[] = catalogue.hubFaqs;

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
