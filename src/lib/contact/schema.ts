import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().max(254).pipe(z.email()),
  subject: z.string().trim().min(1).max(150),
  message: z.string().trim().min(10).max(5000),
  // Honeypot: ignored by validation; the handler answers 200 when it is non-empty.
  website: z.string().max(200).optional(),
});

export type ContactRequest = z.infer<typeof contactSchema>;
