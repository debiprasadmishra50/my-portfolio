import { useEffect, useState } from "react";

type SectionRef = { id: string };

/**
 * Id of the section crossing the middle band of the viewport (45%–50% from the top), or null before any
 * section has reached it. Shared by the header nav and the section rail so both always mark the same section.
 */
export function useActiveSection(items: readonly SectionRef[]): string | null {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const targets = items
      .map((item) => document.getElementById(item.id))
      .filter((element): element is HTMLElement => element !== null);
    if (targets.length === 0 || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [items]);

  return active;
}
