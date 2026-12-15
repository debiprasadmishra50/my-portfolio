import { Brain, Cloud, Coins, Network, Server, Users, type LucideIcon } from "lucide-react";
import type { SkillIcon } from "@/content";

export const skillIconMap: Record<SkillIcon, LucideIcon> = {
  network: Network,
  server: Server,
  cloud: Cloud,
  brain: Brain,
  coins: Coins,
  users: Users,
};
