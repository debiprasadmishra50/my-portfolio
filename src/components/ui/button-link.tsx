import type { ReactNode } from "react";
import { SiteLink } from "./site-link";

type ButtonLinkProps = {
  href: string;
  variant: "primary" | "secondary";
  children: ReactNode;
  external?: boolean;
  /** Ask the browser to download the file (same-origin links only). */
  download?: boolean;
  className?: string;
};

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 sm:text-base";

const variants = {
  primary: "bg-brand-gradient text-on-brand shadow-[0_8px_30px_-8px_var(--color-glow-brand-2)] hover:shadow-[0_12px_40px_-8px_var(--color-glow-brand-2)]",
  secondary: "border border-line-strong bg-bg/70 text-ink backdrop-blur hover:border-brand hover:text-brand",
};

/**
 * Link styled as a button (in-site routes and anchors, mailto, file downloads and external links). In-site links go
 * through `SiteLink` so Back/Forward keep working. Touch target >= 44 px.
 */
export function ButtonLink({ href, variant, children, external = false, download = false, className = "" }: ButtonLinkProps) {
  const classes = `${base} ${variants[variant]} ${className}`;
  const inSite = !external && !download && (href.startsWith("/") || href.startsWith("#"));
  if (inSite) {
    return (
      <SiteLink href={href} className={classes}>
        {children}
      </SiteLink>
    );
  }
  return (
    <a
      href={href}
      className={classes}
      download={download || undefined}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}
