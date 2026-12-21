"use client";

import { useEffect, useState } from "react";
import { SiteLink } from "@/components/ui/site-link";
import { useActiveSection } from "@/lib/use-active-section";

type NavItem = { id: string; label: string };

type SectionRailProps = {
  items: readonly NavItem[];
  /**
   * Opt-in gate: the rail appears once this element's top has risen past the middle of the viewport (e.g. after the
   * home hero). Without it the rail is shown from the start.
   */
  afterSelector?: string;
};

/**
 * Wide-screen (≥1440px) section index fixed in the left gutter: numbered ticks, the current section highlighted,
 * labels for the current section and, on hover or keyboard focus, for all. Rendered by each page with its own
 * sections; hidden and `inert` until `afterSelector` (if given) has scrolled past. Uses the same active-section
 * tracking as the header so both always agree.
 */
export function SectionRail({ items, afterSelector }: SectionRailProps) {
  const active = useActiveSection(items);
  const [afterPassed, setAfterPassed] = useState(false);
  const visible = afterSelector === undefined || afterPassed;

  useEffect(() => {
    if (afterSelector === undefined) return;
    const after = document.querySelector(afterSelector);
    if (!after || !("IntersectionObserver" in window)) return;
    // Root = everything above the middle of the viewport: `after` intersects once its top has passed that line,
    // and stays intersecting however far below it the reader goes.
    const observer = new IntersectionObserver(([entry]) => setAfterPassed(entry.isIntersecting), {
      rootMargin: "100000px 0px -50% 0px",
    });
    observer.observe(after);
    return () => observer.disconnect();
  }, [afterSelector]);

  return (
    <nav
      aria-label="Page sections"
      inert={!visible}
      className={`group fixed top-1/2 left-5 z-30 hidden -translate-y-1/2 transition-opacity duration-300 ease-out motion-reduce:transition-none min-[1440px]:block ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <ol className="flex flex-col">
        {items.map((item, index) => {
          const current = active === item.id;
          return (
            <li key={item.id}>
              <SiteLink
                href={`#${item.id}`}
                aria-current={current ? "true" : undefined}
                className={`flex min-h-8 items-center gap-2 py-1 font-mono text-xs transition-colors duration-150 motion-reduce:transition-none ${
                  current ? "text-brand" : "text-muted hover:text-ink focus-visible:text-ink"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-px transition-[width] duration-200 motion-reduce:transition-none ${
                    current ? "bg-brand-gradient w-6" : "w-3 bg-line-strong"
                  }`}
                />
                <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <span
                  className={`font-sans font-medium whitespace-nowrap transition-opacity duration-150 motion-reduce:transition-none ${
                    current ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
                  }`}
                >
                  {item.label}
                </span>
              </SiteLink>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
