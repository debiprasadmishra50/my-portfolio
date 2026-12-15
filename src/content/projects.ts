import { z } from "zod";

export const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  description: z.string().min(1),
  tags: z.array(z.string().min(1)),
  url: z.url().optional(),
});

export const projectsSchema = z.array(projectSchema);

export type Project = z.infer<typeof projectSchema>;

export const projects: Project[] = projectsSchema.parse([
  {
    slug: "sample-project",
    title: "Sample Project",
    description: "A placeholder project description.",
    tags: ["TypeScript", "Next.js"],
    url: "https://example.com",
  },
]);
