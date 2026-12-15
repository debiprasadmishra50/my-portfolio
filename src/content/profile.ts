import { z } from "zod";

export const profileSchema = z.object({
  name: z.string().min(1),
  headline: z.string().min(1),
  summary: z.string().min(1),
  location: z.string().min(1),
  email: z.email(),
});

export type Profile = z.infer<typeof profileSchema>;

export const profile: Profile = profileSchema.parse({
  name: "Your Name",
  headline: "Software Engineer",
  summary: "A short introduction about what you build and what you care about.",
  location: "City, Country",
  email: "you@example.com",
});
