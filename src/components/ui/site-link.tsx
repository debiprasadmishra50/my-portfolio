"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";

type SiteLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  /** In-site path (`/services`, `/#about`) or a hash on the current page (`#contact`). */
  href: string;
};

/** Frames to wait for the target to render after a cross-page navigation (~1 s at 60 fps). */
const maxFrames = 60;

/**
 * Moves focus to the hash target once it is on the page, like a native anchor jump moves the keyboard starting
 * point. Non-focusable targets get `tabindex="-1"` and no outline (only the focus moves, not a ring around a section).
 */
function focusHashTarget(url: URL) {
  const id = decodeURIComponent(url.hash.slice(1));
  let frames = 0;
  const attempt = () => {
    const target = id === "top" ? document.body : document.getElementById(id);
    if (target && window.location.pathname === url.pathname) {
      if (target.tabIndex < 0 && !target.hasAttribute("tabindex")) {
        target.setAttribute("tabindex", "-1");
        target.classList.add("outline-none");
      }
      target.focus({ preventScroll: true });
      return;
    }
    frames += 1;
    if (frames < maxFrames) requestAnimationFrame(attempt);
  };
  requestAnimationFrame(attempt);
}

/**
 * `next/link` for every in-site link, hashes included. Plain `<a href="#id">` jumps write history entries without
 * the app router's state, and Next ignores Back/Forward onto them (the URL changes, the page does not). A hash-only
 * href resolves against the current path; Next scrolls to the target (smooth via CSS unless reduced motion) and this
 * moves focus there.
 */
export function SiteLink({ href, onClick, ...props }: SiteLinkProps) {
  const pathname = usePathname();
  const resolved = href.startsWith("#") ? `${pathname}${href}` : href;

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
    if (event.defaultPrevented || modified) return;
    const url = new URL(resolved, window.location.href);
    if (url.hash.length > 1) focusHashTarget(url);
  };

  return <Link {...props} href={resolved as Route} onClick={handleClick} />;
}
