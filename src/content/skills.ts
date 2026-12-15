import { z } from "zod";

export const skillIcons = ["network", "server", "cloud", "brain", "coins", "users"] as const;

export const skillSchema = z.object({
  label: z.string().min(1).max(32),
  /** 1–5 in half steps; a literal union keeps `Rating` exact for `ratingLevels`. */
  rating: z.literal([1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]),
  items: z.array(z.string().min(1)).min(1),
});

export const skillGroupSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  category: z.string().min(1),
  icon: z.enum(skillIcons),
  skills: z.array(skillSchema).min(1),
});

export const skillsSchema = z.array(skillGroupSchema).min(1);

export type Skill = z.infer<typeof skillSchema>;
export type SkillGroup = z.infer<typeof skillGroupSchema>;
export type SkillIcon = SkillGroup["icon"];
export type Rating = Skill["rating"];

export const ratingLevels: Record<Rating, string> = {
  5: "Expert",
  4.5: "Advanced",
  4: "Experienced",
  3.5: "Proficient",
  3: "Skillful",
  2.5: "Competent",
  2: "Beginner",
  1.5: "Familiar",
  1: "Novice",
};

export const skills: SkillGroup[] = skillsSchema.parse([
  {
    id: "ai",
    category: "AI Engineering",
    icon: "brain",
    skills: [
      { label: "Agentic AI & GenAI", rating: 4, items: ["Agentic AI", "GenAI", "LangChain", "LangGraph", "Hugging Face"] },
      {
        label: "RAG & Vector Search",
        rating: 4,
        items: [
          "RAG",
          "Pinecone",
          "Qdrant",
          "Weaviate",
          "Chroma",
          "pgvector",
          "Mongo Vector DB",
          "Knowledge Graphs",
          "Embeddings",
        ],
      },
      {
        label: "LLMs, MCP & A2A",
        rating: 4,
        items: ["OpenAI", "Claude", "OpenRouter", "Requesty", "Automation", "Agentic Workflows", "MCP", "A2A"],
      },
      {
        label: "Prompting & Evals",
        rating: 4,
        items: ["Prompt Engineering", "LLM Observability", "Evals (MRR, NDCG, LLM-as-Judge)"],
      },
    ],
  },
  {
    id: "architecture",
    category: "Architecture & Systems",
    icon: "network",
    skills: [
      { label: "System Architecture", rating: 4, items: ["HLD", "LLD"] },
      { label: "Event-Driven", rating: 4, items: ["Kafka", "RabbitMQ", "NATS JetStream", "MQTT"] },
      { label: "Microservices & Modular Monolith", rating: 4, items: ["Microservices", "Modular Monolith"] },
      { label: "API Design", rating: 5, items: ["REST", "GraphQL", "gRPC", "WebSockets", "SSE", "Streamable HTTP"] },
      { label: "DDD & Clean Architecture", rating: 4, items: ["Domain-Driven Design", "SOA", "Clean Architecture"] },
      {
        label: "Resilience Patterns",
        rating: 4,
        items: ["Circuit Breaking", "CQRS", "API Gateway", "Strangler", "Bulkhead", "Saga", "Aggregator"],
      },
      { label: "Data & Performance", rating: 4, items: ["Data Modelling", "Caching", "Performance Tuning"] },
    ],
  },
  {
    id: "full-stack",
    category: "Full-Stack & Data",
    icon: "server",
    skills: [
      { label: "Node / NestJS", rating: 5, items: ["Node.js", "Express", "NestJS"] },
      { label: "Python / FastAPI", rating: 5, items: ["Python", "FastAPI", "SQLAlchemy"] },
      {
        label: "Java / Spring Boot",
        rating: 3.5,
        items: [
          "Java SE",
          "J2EE / Jakarta EE",
          "Hibernate",
          "Spring Boot",
          "Spring MVC",
          "Spring Security",
          "Spring HATEOAS",
        ],
      },
      { label: "React / Next.js / RN", rating: 5, items: ["React", "Next.js", "React Native", "Expo Router"] },
      {
        label: "Databases",
        rating: 4,
        items: [
          "PostgreSQL",
          "MySQL",
          "Oracle",
          "MongoDB",
          "SQLite",
          "Redis",
          "Neo4j",
          "Time-series DBs",
          "Vector DBs (Pinecone, Qdrant, Weaviate, Chroma, pgvector)",
        ],
      },
    ],
  },
  {
    id: "cloud",
    category: "Cloud, DevOps & Security",
    icon: "cloud",
    skills: [
      {
        label: "Security Engineering",
        rating: 4,
        items: ["Data Encryption", "IAM", "OAuth", "SSO", "Postgres RLS", "Secure-by-design"],
      },
      { label: "AWS & Firebase", rating: 4, items: ["AWS Services", "Networking", "Cost Optimisation", "Firebase"] },
      {
        label: "Observability",
        rating: 4,
        items: ["Logging", "Metrics", "Tracing", "Datadog", "New Relic", "ELK", "Prometheus", "Grafana"],
      },
      {
        label: "Docker / K8s / CI-CD",
        rating: 4,
        items: ["Docker", "Kubernetes (EKS)", "GitHub Actions", "Bitbucket", "CI/CD"],
      },
      { label: "Terraform / IaC", rating: 3, items: ["Terraform", "Terragrunt", "IaC"] },
    ],
  },
  {
    id: "web3",
    category: "Web3",
    icon: "coins",
    skills: [
      { label: "Web3 Architecture", rating: 4, items: ["Wallets", "Layer 1 Integration", "Layer 2 Integration"] },
      { label: "Tokenomics & DeFi", rating: 4, items: ["Supply & Emission", "Incentives", "ERC-20", "NFTs", "DeFi"] },
      { label: "Ethereum / Solana / Hedera", rating: 4, items: ["Ethereum", "EVM", "Solana", "Hedera", "ICP"] },
    ],
  },
  {
    id: "leadership",
    category: "Leadership & Delivery",
    icon: "users",
    skills: [
      { label: "Capacity Planning", rating: 5, items: ["Capacity Planning", "Estimation", "Delivery Ownership"] },
      { label: "Stakeholder Management", rating: 5, items: ["Stakeholder Management", "Client Deliverables"] },
      { label: "Technical Leadership", rating: 5, items: ["Technical Leadership", "Mentorship", "Code Reviews"] },
      { label: "Communication & Decisions", rating: 4, items: ["Communication", "Decision Making", "Adaptability"] },
      { label: "Project Management", rating: 4, items: ["Agile", "Scrum", "Kanban"] },
      {
        label: "Documentation & Delivery",
        rating: 5,
        items: ["Technical Documentation", "Coding Principles", "Product Delivery"],
      },
    ],
  },
]);
