const sizes = { sm: "size-2.5", lg: "size-3.5" };

/** Green "available" indicator: a solid dot with a pulsing halo (the halo is motion-only; reduced motion shows the dot alone). */
export function StatusDot({ size = "sm", className = "" }: { size?: "sm" | "lg"; className?: string }) {
  return (
    <span aria-hidden="true" className={`relative inline-flex shrink-0 ${sizes[size]} ${className}`}>
      <span className="absolute inset-0 rounded-full bg-available opacity-60 motion-safe:animate-ping" />
      <span className={`relative inline-flex rounded-full bg-available ${sizes[size]}`} />
    </span>
  );
}
