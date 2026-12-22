import { z } from "zod";

const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);

export const experienceItemSchema = z.object({
  company: z.string().min(1),
  role: z.string().min(1),
  location: z.string().min(1),
  url: z.url({ protocol: /^https$/ }).optional(),
  start: yearMonth,
  end: yearMonth.nullable(),
  highlights: z.array(z.string().min(1)).min(1),
});

export const experienceSchema = z.array(experienceItemSchema).min(1);

export type ExperienceItem = z.infer<typeof experienceItemSchema>;

export const experience: ExperienceItem[] = experienceSchema.parse([
  {
    company: "Daniyal Technologies",
    role: "SDE-III Senior Full-Stack Developer",
    location: "Remote",
    start: "2026-04",
    end: null,
    highlights: [
      "Sole owner of the operations hub for Simple POS and Buddy POS: employee auto-scheduling across time zones and stores, roles & permissions, and compliance checks.",
      "Designed a greedy-algorithm scheduler and shipped auto-scheduling to production in 7 days, solving what the company had struggled with for 6+ months.",
      "Owned the Task, Employee, Time Clock, Forms & Checklist, POS, Register, Customer Support and Appointments modules, plus deployment (CI/CD).",
      "Automated the SDLC and agentic pipeline end-to-end with Claude Code: requirements, architecture, spec-driven development, testing, git, docs and deployment.",
    ],
  },
  {
    company: "Rapid Innovation",
    role: "Software Architect",
    location: "Remote",
    start: "2025-05",
    end: "2026-01",
    highlights: [
      "Sole architect for XStrela (now PHYND), a Web2 + Web3 gaming marketplace and launchpad; led microservices architecture, governance, roadmap, capacity planning and international client delivery across a 3-year engagement; supported a $10M Series A raise.",
      "Engineered the platform with API Gateway, Circuit Breaking, Event Sourcing and Aggregation patterns; implemented Optimistic Concurrency Control and designed for horizontal/vertical scaling, fault tolerance, observability and Multi-AZ deployment.",
      "Re-architected XStrela into PHYND, an ad-revenue cloud-gaming platform now on Samsung, LG and Amazon Fire TV: scalable content delivery and adaptive streaming for console-free gameplay, a Web2-first platform and a roadmap for future Web3 integration.",
      "Sole architect and technical lead of Monotelo, an AI-driven US tax-filing platform (web, iOS, Android) on Next.js, React Native (Expo Router) and NestJS, with Firebase push notifications.",
      "Built the Monotelo AI filing engine: W-2/1099 PDF parsing to auto-fill forms, RAG on pgvector with LLMs routed via Requesty, and an assistant that asks for missing data, explains forms and fills in answers.",
      "Architected and led the Solana Web3 Football Fantasy platform: Match Manager, Escrow and Scoring smart contracts plus a wallet-integrated frontend for secure gameplay, settlement and on-chain rewards.",
      "Built off-chain EPL stats ingestion and sync with crons, queues and WebSockets: real-time scoring, leaderboards, head-to-head and mini-leagues.",
      "Optimised GICE AWS infrastructure, reducing cloud spend by ~50% through right-sizing, caching, architecture improvements and retention policies.",
    ],
  },
  {
    company: "Rapid Innovation",
    role: "Associate Architect",
    location: "Remote",
    start: "2023-04",
    end: "2025-04",
    highlights: [
      "Led end-to-end architecture for the GICE non-custodial wallet on React Native (Expo Router) for iOS and Android across Ethereum L1 + Polygon L2: modular monolith + GraphQL (Strawberry) + PostgreSQL, secure DeFi integrations, on-ramp/off-ramp, SushiSwap token swaps, tokenomics and ERC-20 launch.",
      "Built the GICE AI voice assistant as a Python/FastAPI module (LangChain, LiveKit, ElevenLabs, Silero VAD, OpenAI, SQLAlchemy, pgvector) with LangGraph conversation state; it explains charts and forms in real time and acts on request.",
      "Owned App Store and Play Store releases end to end with rolling deployments; isolated each user's financial data with PostgreSQL row-level security; added Firebase push notifications.",
      "Built layered AI guardrails: prompt-injection and jailbreak detection, PII redaction, intent and abuse filtering, retrieval RBAC and similarity thresholds, citation and grounding checks, faithfulness and schema validation.",
      "Built Isobot, a production voice AI for telemarketing: Pinecone RAG knowledge base, LangGraph state, CrewAI, Whisper, Silero VAD, ElevenLabs, OpenAI models via Requesty, and LiveKit orchestration.",
      "Architected and delivered the Tinium HazMat supply-chain platform on Hedera Hashgraph: tamper-proof Digital Shipping Records and cryptographic audit trails to automate document workflows and compliance.",
      "Built scalable transport services (truck/ship) with IoT connectivity and live shipment tracking; integrated CHEMTREC HazMat ingestion pipelines to auto-generate shipping records.",
      "Drove PICO Wallet research, planning and team execution; implemented AWS Cognito auth and KMS-backed hybrid wallets with online/offline security modes.",
    ],
  },
  {
    company: "Rapid Innovation",
    role: "Senior Software Developer",
    location: "Remote",
    start: "2021-11",
    end: "2023-03",
    highlights: [
      "Led the migration from leaptrade.com to arkade.gg as backend lead: a scalable NestJS/PostgreSQL marketplace with a React storefront, Stripe payments (webhooks, retries) and core e-commerce (cart to checkout, coupons, gift cards).",
      "Integrated game metadata and recommendations (Steam, IGDB) and hardened authentication with Argon2.",
    ],
  },
  {
    company: "Hexaware Technologies",
    role: "Associate Software Developer",
    location: "Chennai, India",
    start: "2020-01",
    end: "2020-05",
    highlights: [
      "Built a Leave Management module for the company portal (Spring, Hibernate, TypeScript) with role-based access (Admin, HR, Manager, Employee) and end-to-end leave apply and reject.",
    ],
  },
]);
