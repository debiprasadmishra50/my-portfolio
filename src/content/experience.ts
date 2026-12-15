import { z } from "zod";

export const experienceItemSchema = z.object({
  company: z.string().min(1),
  role: z.string().min(1),
  start: z.string().min(1),
  end: z.string().min(1).nullable(),
  highlights: z.array(z.string().min(1)),
});

export const experienceSchema = z.array(experienceItemSchema);

export type ExperienceItem = z.infer<typeof experienceItemSchema>;

export const experience: ExperienceItem[] = experienceSchema.parse([
  {
    company: "Company Name",
    role: "Software Engineer",
    start: "2022-01",
    end: null,
    highlights: ["Placeholder highlight describing your impact."],
  },
]);
