/** Fixed engineering-grid backdrop with two soft brand glows. Purely decorative. */
export function BlueprintGrid() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="bg-blueprint absolute inset-0 [mask-image:radial-gradient(ellipse_90%_70%_at_50%_30%,black_35%,transparent_100%)]" />
      <div className="absolute -top-40 left-1/2 size-[42rem] -translate-x-[70%] rounded-full bg-glow-brand opacity-40 blur-3xl" />
      <div className="absolute -top-24 right-0 size-[30rem] translate-x-1/4 rounded-full bg-glow-brand-2 opacity-30 blur-3xl" />
    </div>
  );
}
