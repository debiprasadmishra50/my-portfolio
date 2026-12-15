import type { Metadata } from "next";
import type { ReactNode } from "react";
import { profile } from "@/content";
import "./globals.css";

export const metadata: Metadata = {
  title: `${profile.name} | ${profile.headline}`,
  description: profile.summary,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
