import { ArrowUp } from "lucide-react";
import { Container } from "@/components/ui/container";

export function SiteFooter({ name, location }: { name: string; location: string }) {
  return (
    <footer className="border-t border-line py-8">
      <Container className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <p className="text-sm text-muted">
          © {new Date().getFullYear()} {name} <span aria-hidden="true">·</span> {location}
        </p>
        <a
          href="#top"
          className="inline-flex min-h-11 items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-muted transition-colors hover:text-brand"
        >
          <ArrowUp aria-hidden="true" className="size-4" />
          Back to top
        </a>
      </Container>
    </footer>
  );
}
