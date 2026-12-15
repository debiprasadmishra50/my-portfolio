import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center gap-5 px-6 text-center">
      <p className="eyebrow text-brand">Error 404 · no such route</p>
      <h1 className="text-4xl font-bold text-ink sm:text-5xl">
        Page <span className="text-gradient">not found</span>
      </h1>
      <p className="text-muted">The page you are looking for does not exist.</p>
      <Link
        href="/"
        className="bg-brand-gradient inline-flex min-h-11 items-center rounded-full px-6 py-2.5 font-semibold text-on-brand transition duration-200 hover:-translate-y-0.5"
      >
        Back to home
      </Link>
    </main>
  );
}
