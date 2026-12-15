"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-4xl font-bold text-blue-700">Something went wrong</h1>
      <p role="alert" className="text-muted">
        An unexpected error occurred. Please try again.
      </p>
      <button
        type="button"
        onClick={reset}
        className="rounded-full bg-purple-600 px-6 py-3 font-semibold text-white hover:bg-purple-700"
      >
        Try again
      </button>
    </main>
  );
}
