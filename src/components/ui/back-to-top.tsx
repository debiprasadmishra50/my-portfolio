"use client";

import { ArrowUp } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SiteLink } from "./site-link";

/**
 * The element the button waits to scroll past, first match wins: the page's intro marked `data-page-intro` (home hero,
 * services hub and service pages, quote page), so it appears as the first section after it comes into view; else the
 * first rendered block in `<main>`, so any new route gets the button too.
 */
const DEFAULT_AFTER = ["#main [data-page-intro]", "#main > :not(script)"];

type BackToTopProps = {
  /** Shown once the first of these that exists has scrolled out above the viewport. */
  afterSelectors?: readonly string[];
  /** Hidden while this element is on screen (it carries its own back-to-top link). */
  hideWhileSelector?: string;
};

/**
 * Floating back-to-top link. `#top` site link, so it scrolls like the footer link:
 * smooth via CSS, instant under prefers-reduced-motion. When hidden it is `inert`
 * (out of the tab order and the accessibility tree), not just transparent.
 */
export function BackToTop({ afterSelectors = DEFAULT_AFTER, hideWhileSelector = "body > footer" }: BackToTopProps) {
  // Rendered once in the root layout, so it outlives client navigations: re-pick the element on every route.
  const pathname = usePathname();
  const [passed, setPassed] = useState(false);
  const [footerInView, setFooterInView] = useState(false);

  useEffect(() => {
    const after = afterSelectors.map((selector) => document.querySelector(selector)).find((element) => element !== null);
    const footer = document.querySelector(hideWhileSelector);
    if (!after || !("IntersectionObserver" in window)) return;

    // The root extends far below the viewport, so `after` only stops intersecting once it is above the
    // viewport. A plain root would miss a jump (anchor link) from below the fold straight past it.
    const passedObserver = new IntersectionObserver(([entry]) => setPassed(!entry.isIntersecting), {
      rootMargin: "0px 0px 100000px 0px",
    });
    const footerObserver = new IntersectionObserver(([entry]) => setFooterInView(entry.isIntersecting));
    passedObserver.observe(after);
    if (footer) footerObserver.observe(footer);
    return () => {
      passedObserver.disconnect();
      footerObserver.disconnect();
    };
  }, [afterSelectors, hideWhileSelector, pathname]);

  const visible = passed && !footerInView;

  return (
    <SiteLink
      href="#top"
      aria-label="Back to top"
      inert={!visible}
      className={`fixed right-4 bottom-4 z-30 inline-flex size-11 items-center justify-center rounded-full border border-line-strong bg-surface text-brand shadow-[0_0_24px_-6px_var(--color-glow-brand)] transition-[opacity,translate] duration-200 ease-out hover:text-brand-2 motion-reduce:transition-none sm:right-6 sm:bottom-6 ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <ArrowUp aria-hidden="true" className="size-5" />
    </SiteLink>
  );
}
