import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { profile } from "@/content";
import { AvailabilityBar } from "@/components/layout/availability-bar";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { BackToTop } from "@/components/ui/back-to-top";
import { BlueprintGrid } from "@/components/ui/blueprint-grid";
import { RevealController } from "@/components/ui/reveal-controller";
import { SiteLink } from "@/components/ui/site-link";
import { pageLinks, sections, siteUrl } from "@/lib/site";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";

const display = Space_Grotesk({ subsets: ["latin"], display: "swap", variable: "--font-space-grotesk" });
const sans = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap", variable: "--font-jetbrains-mono" });

const title = `${profile.name} | ${profile.headline}`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description: profile.summary,
  alternates: { canonical: "/" },
  icons: { icon: "/icon.svg" },
  // Google Search Console ownership (HTML tag method); the file method is public/google93e00427f0ff471d.html.
  verification: { google: "tF_JIe87iIVVQf9HszcXkE2xdO9v1V4b5eOBHmTRpSc" },
  openGraph: {
    type: "profile",
    url: "/",
    title,
    description: profile.summary,
    siteName: profile.name,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title, description: profile.summary },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning: the theme script and browser extensions change <html>/<body> attributes
    // before hydration. It only applies one level deep, so real mismatches inside the page still warn.
    // data-scroll-behavior: Next turns the CSS smooth scroll off for route changes and keeps it for hash jumps.
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <head>
        {/* The site has its own light/dark theme; this documented Dark Reader opt-out stops it rewriting
            SVG attributes before hydration (a hydration mismatch). */}
        <meta name="darkreader-lock" />
        {/* react-ok: RX-02 constant script from src/lib/theme.ts, no user input; sets the theme before first paint */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body id="top" className="min-h-screen antialiased" suppressHydrationWarning>
        {/* replace: a skip link moves focus; it should not add a Back step. */}
        <SiteLink
          href="#main"
          replace
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-brand focus:px-5 focus:py-3 focus:font-semibold focus:text-on-brand"
        >
          Skip to content
        </SiteLink>
        <BlueprintGrid />
        <AvailabilityBar availability={profile.availability} booking={profile.booking} />
        <SiteHeader
          items={sections}
          pages={pageLinks}
          name={profile.name}
          booking={{ url: profile.booking.url, label: profile.booking.label }} />
        {children}
        <SiteFooter name={profile.name} location={profile.location} booking={profile.booking} pages={pageLinks} />
        <BackToTop />
        <RevealController />
        {/* Vercel Web Analytics: reports only on Vercel deployments; sends nothing in development. */}
        <Analytics />
      </body>
    </html>
  );
}
