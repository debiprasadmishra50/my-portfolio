"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center gap-5 px-6 text-center">
      <p className="eyebrow text-brand">Error · unexpected state</p>
      <h1 className="text-4xl font-bold text-ink sm:text-5xl">Something went wrong</h1>
      <p role="alert" className="text-muted">
        An unexpected error occurred. Please try again.
      </p>
      <button
        type="button"
        onClick={reset}
        className="bg-brand-gradient inline-flex min-h-11 items-center rounded-full px-6 py-2.5 font-semibold text-on-brand transition duration-200 hover:-translate-y-0.5"
      >
        Try again
      </button>
    </main>
  );
}
