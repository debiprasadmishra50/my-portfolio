import type { ReactNode } from "react";

type FrameProps = {
  children: ReactNode;
  label?: string;
  className?: string;
};

const tick = "pointer-events-none absolute size-3 border-brand";

/** Technical frame: thin border with corner ticks and an optional mono figure label. */
export function Frame({ children, label, className = "" }: FrameProps) {
  return (
    <div className={`relative rounded-sm border border-line bg-surface/70 backdrop-blur-[2px] ${className}`}>
      <span aria-hidden="true" className={`${tick} -left-px -top-px border-l-2 border-t-2`} />
      <span aria-hidden="true" className={`${tick} -right-px -top-px border-r-2 border-t-2`} />
      <span aria-hidden="true" className={`${tick} -bottom-px -left-px border-b-2 border-l-2`} />
      <span aria-hidden="true" className={`${tick} -bottom-px -right-px border-b-2 border-r-2`} />
      {label ? (
        <span aria-hidden="true" className="eyebrow absolute -top-2.5 left-5 max-w-[calc(100%-2.5rem)] truncate bg-bg px-2 text-[0.6875rem] whitespace-nowrap text-muted">
          {label}
        </span>
      ) : null}
      {children}
    </div>
  );
}
