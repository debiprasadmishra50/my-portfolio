"use client";

import { useEffect, useRef } from "react";

/** Share of the page scrolled, 0–1 (1 when the page does not scroll). */
export function scrollFraction(scrollY: number, scrollHeight: number, viewportHeight: number): number {
  const scrollable = scrollHeight - viewportHeight;
  if (scrollable <= 0) return 1;
  return Math.min(1, Math.max(0, scrollY / scrollable));
}

/**
 * Thin reading-progress bar along the bottom edge of the sticky header. Decorative (the section rail and the
 * header carry the navigable position), so it is hidden from assistive tech. Updated once per frame by writing
 * the transform directly, so scrolling never re-renders React.
 */
export function ScrollProgress() {
  const barRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const root = document.documentElement;
      const fraction = scrollFraction(window.scrollY, root.scrollHeight, window.innerHeight);
      if (barRef.current) barRef.current.style.transform = `scaleX(${fraction})`;
    };
    const schedule = () => {
      if (frame === 0) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 -bottom-px h-0.5 overflow-hidden">
      <span ref={barRef} className="bg-brand-gradient block h-full origin-left" style={{ transform: "scaleX(0)" }} />
    </span>
  );
}
