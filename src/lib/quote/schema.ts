import { z } from "zod";

export const budgetOptions = [
  { value: "unsure", label: "Not sure yet" },
  { value: "lt-5k", label: "Under $5k" },
  { value: "5k-10k", label: "$5k - $10k" },
  { value: "10k-25k", label: "$10k - $25k" },
  { value: "25k-plus", label: "$25k+" },
] as const;

export const timelineOptions = [
  { value: "asap", label: "As soon as possible" },
  { value: "1-3-months", label: "1-3 months" },
  { value: "3-6-months", label: "3-6 months" },
  { value: "flexible", label: "Flexible" },
] as const;

export const quoteSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().max(254).pipe(z.email()),
  service: z.string().min(1).max(100),
  budget: z.enum(budgetOptions.map((o) => o.value) as [string, ...string[]]),
  timeline: z.enum(timelineOptions.map((o) => o.value) as [string, ...string[]]),
  message: z.string().trim().min(10).max(5000),
  // Honeypot: ignored by validation; the handler answers 200 when it is non-empty.
  website: z.string().max(200).optional(),
});

/** Server-side schema: `service` must be a known slug or "other". */
export const createQuoteSchema = (slugs: readonly string[]) =>
  quoteSchema.extend({
    service: z.string().refine((v) => v === "other" || slugs.includes(v)),
  });

export type QuoteRequest = z.infer<typeof quoteSchema>;
