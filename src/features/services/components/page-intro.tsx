import type { ReactNode } from "react";

type PageIntroProps = { eyebrow: string; title: string; children?: ReactNode; titleId?: string };

/** Top of a services page: mono eyebrow, the page's single h1 and an optional lead/CTA slot. */
export function PageIntro({ eyebrow, title, children, titleId }: PageIntroProps) {
  return (
    <header data-page-intro className="max-w-3xl">
      <p className="eyebrow flex items-center gap-3 text-brand">
        <span aria-hidden="true" className="h-px w-8 bg-brand" />
        {eyebrow}
      </p>
      <h1 id={titleId} className="mt-4 text-[clamp(2rem,5vw,3.25rem)] font-bold text-ink">
        {title}
      </h1>
      {children}
    </header>
  );
}
