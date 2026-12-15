"use client";

import { useEffect, useState } from "react";
import { useActiveSection } from "@/lib/use-active-section";

type NavItem = { id: string; label: string };

type SectionRailProps = {
  items: readonly NavItem[];
  /** The rail appears once this element's top has risen past the middle of the viewport (i.e. after the hero). */
  afterSelector?: string;
};

/**
 * Wide-screen (≥1440px) section index fixed in the left gutter: numbered ticks, the current section highlighted,
 * labels for the current section and, on hover or keyboard focus, for all. Hidden and `inert` while the hero is on
 * screen. Shares the active-section tracking with the header so both always agree.
 */
export function SectionRail({ items, afterSelector = "#about" }: SectionRailProps) {
  const active = useActiveSection(items);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const after = document.querySelector(afterSelector);
    if (!after || !("IntersectionObserver" in window)) return;
    // Root = everything above the middle of the viewport: `after` intersects once its top has passed that line,
    // and stays intersecting however far below it the reader goes.
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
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
              <a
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
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
