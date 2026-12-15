import { ImagePlus } from "lucide-react";
import Image from "next/image";

/** Portrait slot: the image when `src` is set, otherwise a clearly marked placeholder frame. */
export function PhotoSlot({ src, alt }: { src: string | null; alt: string }) {
  if (src) {
    return (
      <div className="relative aspect-[4/5] overflow-hidden rounded-sm">
        <Image src={src} alt={alt} fill priority sizes="(min-width: 1024px) 24rem, 60vw" className="object-cover" />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={`${alt} (placeholder: photo goes here)`}
      className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-sm border-2 border-dashed border-line-strong bg-surface/60"
    >
      <svg aria-hidden="true" className="absolute inset-0 size-full text-line" preserveAspectRatio="none" viewBox="0 0 100 100">
        <line x1="0" y1="0" x2="100" y2="100" stroke="currentColor" strokeWidth="0.4" vectorEffect="non-scaling-stroke" />
        <line x1="100" y1="0" x2="0" y2="100" stroke="currentColor" strokeWidth="0.4" vectorEffect="non-scaling-stroke" />
        <circle cx="50" cy="50" r="18" fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="relative flex flex-col items-center gap-2 rounded-md bg-bg/85 px-4 py-3 text-center">
        <ImagePlus aria-hidden="true" className="size-6 text-brand" strokeWidth={1.5} />
        <span className="eyebrow text-[0.6875rem] text-brand">Photo goes here</span>
      </div>
    </div>
  );
}
