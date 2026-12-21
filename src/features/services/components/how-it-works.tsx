import type { ServiceStep } from "@/content";

/** Static class names per step count (Tailwind only sees complete class strings). */
const columns: Record<number, string> = { 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 5: "lg:grid-cols-5" };

/**
 * Steps as a connected flow: an ordered list with numbered nodes joined by a gradient line, running down on
 * small screens and across on large ones. The text is the content; the nodes and line are decoration.
 */
export function HowItWorks({ steps }: { steps: readonly ServiceStep[] }) {
  return (
    <ol role="list" className={`grid gap-0 lg:gap-6 ${columns[steps.length] ?? "lg:grid-cols-4"}`}>
      {steps.map((step, index) => (
        <li
          key={step.title}
          className="relative pb-10 pl-16 last:pb-0 lg:pb-0 lg:pl-0 [&:not(:last-child)]:before:absolute [&:not(:last-child)]:before:top-12 [&:not(:last-child)]:before:bottom-0 [&:not(:last-child)]:before:left-[1.4375rem] [&:not(:last-child)]:before:w-0.5 [&:not(:last-child)]:before:bg-linear-to-b [&:not(:last-child)]:before:from-brand [&:not(:last-child)]:before:to-brand-2 [&:not(:last-child)]:before:content-[''] lg:[&:not(:last-child)]:before:top-6 lg:[&:not(:last-child)]:before:right-[-1.5rem] lg:[&:not(:last-child)]:before:bottom-auto lg:[&:not(:last-child)]:before:left-16 lg:[&:not(:last-child)]:before:h-0.5 lg:[&:not(:last-child)]:before:w-auto lg:[&:not(:last-child)]:before:bg-linear-to-r"
        >
          <span
            aria-hidden="true"
            className="absolute top-0 left-0 grid size-12 place-items-center rounded-full bg-brand-gradient font-mono text-base font-semibold text-on-brand shadow-[0_10px_30px_-10px_var(--color-glow-brand-2)] lg:static"
          >
            {index + 1}
          </span>
          <h3 className="pt-2 text-base font-semibold text-ink lg:mt-5 lg:pt-0">
            <span className="sr-only">Step {index + 1}: </span>
            {step.title}
          </h3>
          <p className="mt-2 text-sm text-muted">{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
