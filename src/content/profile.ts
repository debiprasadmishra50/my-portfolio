import { z } from "zod";

const statSchema = z.object({
  value: z.string().min(1),
  label: z.string().min(1),
});

export const socialLinkSchema = z.object({
  label: z.string().min(1),
  url: z.url({ protocol: /^https$/ }),
  icon: z.enum(["linkedin", "github", "gumroad", "company"]),
  /** Site the link lives on, when the label alone doesn't say it (read by screen readers: "Label (Platform)"). */
  platform: z.string().min(1).optional(),
  /** False for pages that aren't the person (a company page); those stay out of the Person JSON-LD `sameAs`. */
  personal: z.boolean().default(true),
});

export const engagementTypes = ["Full-time", "Contract", "Freelance", "Part-time"] as const;

const availabilitySchema = z.object({
  /** Short status line, e.g. "Open to work". */
  status: z.string().min(1),
  engagements: z.array(z.enum(engagementTypes)).min(1),
  /** Where the work happens, e.g. "Remote". */
  workMode: z.string().min(1),
  /** Who can hire, e.g. "Worldwide". */
  region: z.string().min(1),
});

const bookingSchema = z.object({
  /** Public appointment-booking page (Google Calendar appointment schedule). */
  url: z.url({ protocol: /^https$/ }),
  label: z.string().min(1),
});

const cvSchema = z.object({
  /** Button text, e.g. "Architecture CV". */
  label: z.string().min(1),
  /** Path of the PDF in `public/`. */
  href: z.string().regex(/^\/[\w.-]+\.pdf$/),
});

export const profileSchema = z.object({
  name: z.string().min(1),
  headline: z.string().min(1),
  tagline: z.string().min(1),
  summary: z.string().min(1).max(160),
  about: z.array(z.string().min(1)).min(1).max(4),
  location: z.string().min(1),
  email: z.email(),
  photo: z.string().startsWith("/").nullable(),
  photoAlt: z.string().min(1),
  stats: z.array(statSchema).min(1),
  social: z.array(socialLinkSchema),
  availability: availabilitySchema,
  booking: bookingSchema,
  /** Downloadable CVs: PDFs in `public/`, one hero button each. */
  cvs: z.array(cvSchema),
});

export type Profile = z.infer<typeof profileSchema>;
export type Cv = z.infer<typeof cvSchema>;
export type Stat = z.infer<typeof statSchema>;
export type SocialLink = z.infer<typeof socialLinkSchema>;
export type Availability = z.infer<typeof availabilitySchema>;
export type Booking = z.infer<typeof bookingSchema>;

export const profile: Profile = profileSchema.parse({
  name: "Debi Prasad Mishra",
  headline: "Software Architect & Technical Lead",
  tagline:
    "I design distributed systems that stay up under load, from event-driven microservices to production-grade AI products, and I own them all the way to release.",
  summary:
    "Software Architect & Technical Lead building event-driven microservices, scalable cloud platforms and production LLM products, from architecture to release.",
  about: [
    "I'm a Software Architect and Technical Lead specialising in distributed systems, microservices and scalable cloud platforms. I work across Node.js, NestJS, Python, Java, React and Next.js, and I design REST, GraphQL, gRPC, WebSocket, MCP and A2A APIs with a focus on security, performance, reliability and observability.",
    "I have personally taken seven projects to production and contributed to two more, most of them over 4.5 years at Rapid Innovation. On XStrela I was the sole architect and technical lead: architecture, capacity planning, team management, international client relations, deliverables, code reviews and technical documentation, alongside major code contributions.",
    "I also build LLM applications, RAG pipelines, agentic workflows and automation for production-grade GenAI. Outside of shipping, I research quantum computation, with a keen interest in quantum and post-quantum cryptography and quantum circuit design using IBM Qiskit.",
  ],
  location: "Bhubaneswar, Odisha, India",
  email: "debiprasadmishra50@gmail.com",
  photo: "/profile.webp",
  photoAlt: "Portrait of Debi Prasad Mishra",
  stats: [
    { value: "7 + 2", label: "7 projects to production + 2 contributed" },
    { value: "$10M", label: "Series A supported" },
    { value: "~50%", label: "AWS spend cut on GICE" },
    { value: "7 days", label: "auto-scheduler to production" },
  ],
  social: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/mishra-dp", icon: "linkedin" },
    { label: "GitHub", url: "https://github.com/debiprasadmishra50", icon: "github" },
    { label: "Gumroad", url: "https://debiprasadmishra.gumroad.com/", icon: "gumroad" },
    {
      label: "Built by Architect",
      url: "https://www.linkedin.com/company/built-by-architect",
      icon: "company",
      platform: "LinkedIn",
      personal: false,
    },
  ],
  availability: {
    status: "Open to work",
    engagements: ["Full-time", "Contract", "Freelance", "Part-time"],
    workMode: "Remote",
    region: "Worldwide",
  },
  booking: {
    url: "https://calendar.app.google/4ma1SVX2yaoiwiqN9",
    label: "Book a call",
  },
  cvs: [
    { label: "Architecture CV", href: "/debi-prasad-mishra-cv-architecture.pdf" },
    { label: "AI CV", href: "/debi-prasad-mishra-cv-ai.pdf" },
  ],
});
