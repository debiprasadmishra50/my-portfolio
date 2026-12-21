"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Marks every [data-reveal] element as revealed once it scrolls into view. Renders nothing. Re-scans after each
 * client-side navigation (it lives in the root layout), so pages reached through <Link> reveal too.
 */
export function RevealController() {
  const pathname = usePathname();

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const reveal = (element: Element) => element.setAttribute("data-revealed", "");

    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      targets.forEach(reveal);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          reveal(entry.target);
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
