"use client";

import { CalendarClock, Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SiteLink } from "@/components/ui/site-link";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { initials } from "@/lib/initials";
import { sectionHref, type PageLink } from "@/lib/site";
import { useActiveSection } from "@/lib/use-active-section";
import { ScrollProgress } from "./scroll-progress";

type NavItem = { id: string; label: string };
type BookingLink = { url: string; label: string };

type SiteHeaderProps = { items: readonly NavItem[]; pages: readonly PageLink[]; name: string; booking: BookingLink };

const noSections: readonly NavItem[] = [];

/**
 * Sticky header: section anchors (active-section highlight on the home page, `/#id` links elsewhere), route links
 * such as Services, booking link, theme switch and a mobile disclosure menu.
 */
export function SiteHeader({ items, pages, name, booking }: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const active = useActiveSection(pathname === "/" ? items : noSections);
  const pageActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    const onHashChange = () => setOpen(false);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [open]);

  const linkClass = (current: boolean) =>
    `relative inline-flex min-h-11 items-center px-3 text-sm font-medium transition-colors duration-150 ${
      current ? "text-brand" : "text-muted hover:text-ink"
    }`;
  const mobileLinkClass = (current: boolean) =>
    `flex min-h-12 items-center gap-4 border-b border-line text-base font-medium last:border-b-0 ${current ? "text-brand" : "text-ink"}`;

  return (
    <header className="bg-header sticky top-0 z-40 border-b border-line backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <SiteLink href={pathname === "/" ? "#top" : "/"} className="group inline-flex min-h-11 items-center gap-3">
          <span
            aria-hidden="true"
            className="bg-brand-gradient grid size-9 place-items-center rounded-md font-mono text-xs font-bold tracking-wider text-on-brand shadow-[0_0_24px_-4px_var(--color-glow-brand)]"
          >
            {initials(name)}
          </span>
          <span className="sr-only font-display text-sm font-semibold text-ink sm:not-sr-only">{name}</span>
        </SiteLink>

        <nav aria-label="Sections" className="hidden lg:block">
          <ul className="flex items-center">
            {items.map((item) => (
              <li key={item.id}>
                <SiteLink
                  href={sectionHref(item.id, pathname)}
                  aria-current={active === item.id ? "true" : undefined}
                  className={linkClass(active === item.id)}
                >
                  {item.label}
                  <ActiveBar active={active === item.id} />
                </SiteLink>
              </li>
            ))}
            {pages.map((page) => (
              <li key={page.href}>
                <SiteLink
                  href={page.href}
                  aria-current={pageActive(page.href) ? "page" : undefined}
                  className={linkClass(pageActive(page.href))}
                >
                  {page.label}
                  <ActiveBar active={pageActive(page.href)} />
                </SiteLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          {/* Booking is always in the header row; below lg the theme switch moves into the menu to make room. */}
          <a
            href={booking.url}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-brand-gradient inline-flex min-h-11 items-center gap-2 rounded-full px-3.5 text-sm font-semibold whitespace-nowrap text-on-brand shadow-[0_6px_20px_-8px_var(--color-glow-brand-2)] transition duration-200 hover:-translate-y-0.5 sm:px-4"
          >
            <CalendarClock aria-hidden="true" className="size-4" />
            {booking.label}
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          <div className="hidden lg:block">
            <ThemeToggle />
          </div>
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
            className="inline-flex size-11 items-center justify-center rounded-full border border-line text-ink lg:hidden"
          >
            {open ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
          </button>
        </div>
      </div>

      <div id="mobile-menu" hidden={!open} className="border-t border-line lg:hidden">
        <nav aria-label="Sections" className="mx-auto max-w-6xl px-4 pt-2 sm:px-6">
          <ul className="flex flex-col">
            {items.map((item, index) => (
              <li key={item.id}>
                <SiteLink
                  href={sectionHref(item.id, pathname)}
                  onClick={() => setOpen(false)}
                  aria-current={active === item.id ? "true" : undefined}
                  className={mobileLinkClass(active === item.id)}
                >
                  <MenuIndex index={index} />
                  {item.label}
                </SiteLink>
              </li>
            ))}
            {pages.map((page, index) => (
              <li key={page.href}>
                <SiteLink
                  href={page.href}
                  onClick={() => setOpen(false)}
                  aria-current={pageActive(page.href) ? "page" : undefined}
                  className={mobileLinkClass(pageActive(page.href))}
                >
                  <MenuIndex index={items.length + index} />
                  {page.label}
                </SiteLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 border-t border-line px-4 py-3 sm:px-6">
          <span aria-hidden="true" className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
            Theme
          </span>
          <ThemeToggle touch />
        </div>
      </div>
      <ScrollProgress />
    </header>
  );
}

function ActiveBar({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute inset-x-3 bottom-2 h-px bg-brand-gradient transition-opacity duration-200 ${
        active ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}

function MenuIndex({ index }: { index: number }) {
  return (
    <span aria-hidden="true" className="font-mono text-xs text-muted">
      {String(index + 1).padStart(2, "0")}
    </span>
  );
}
