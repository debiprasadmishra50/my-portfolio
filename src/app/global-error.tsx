"use client";

import { themeInitScript } from "@/lib/theme";
import "./globals.css";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* react-ok: RX-02 constant script from src/lib/theme.ts, no user input */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="bg-blueprint flex min-h-screen flex-col items-center justify-center gap-5 px-6 text-center">
        <p className="eyebrow text-brand">Error · unexpected state</p>
        <h1 className="text-4xl font-bold text-ink sm:text-5xl">Something went wrong</h1>
        <p role="alert" className="text-muted">
          An unexpected error occurred. Please try again.
        </p>
        <button
          type="button"
          onClick={reset}
          className="bg-brand-gradient inline-flex min-h-11 items-center rounded-full px-6 py-2.5 font-semibold text-on-brand"
        >
          Try again
        </button>
      </body>
    </html>
  );
}
