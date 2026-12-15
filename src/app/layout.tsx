import type { Metadata } from "next";
import type { ReactNode } from "react";
import { profile } from "@/content";
import "./globals.css";

export const metadata: Metadata = {
  title: `${profile.name} | ${profile.headline}`,
  description: profile.summary,
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning: browser extensions add attributes to <html>/<body> before hydration.
    // It only applies one level deep, so real mismatches inside the page still warn.
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
