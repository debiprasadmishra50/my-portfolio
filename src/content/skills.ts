import { z } from "zod";

export const skillGroupSchema = z.object({
  category: z.string().min(1),
  items: z.array(z.string().min(1)).min(1),
});

export const skillsSchema = z.array(skillGroupSchema);

export type SkillGroup = z.infer<typeof skillGroupSchema>;

export const skills: SkillGroup[] = skillsSchema.parse([
  { category: "Languages", items: ["TypeScript", "JavaScript"] },
  { category: "Frameworks", items: ["React", "Next.js"] },
]);
