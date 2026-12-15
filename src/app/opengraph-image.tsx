import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/content";
import { readCssTokens } from "@/lib/css-tokens";
import { siteUrl } from "@/lib/site";

// next-ok: NX-15 required by output: "export" (no Cache Components); the image is rendered once at build time
export const dynamic = "force-static";

export const alt = `${profile.name}, ${profile.headline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Link-preview card (Open Graph / X) in the dark theme. Colours come from the tokens in globals.css. */
export default async function OpengraphImage() {
  const css = await readFile(join(process.cwd(), "src/app/globals.css"), "utf8");
  const t = readCssTokens(css, ".dark");

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        background: `linear-gradient(135deg, ${t.bg} 0%, ${t["surface-2"]} 100%)`,
        color: t.ink,
      }}
    >
      <div style={{ display: "flex", height: 8, width: 160, borderRadius: 4, background: `linear-gradient(90deg, ${t.brand}, ${t["brand-2"]})` }} />
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 700, letterSpacing: -2 }}>{profile.name}</div>
        <div style={{ display: "flex", marginTop: 12, fontSize: 40, color: t.brand }}>{profile.headline}</div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 28, lineHeight: 1.4, color: t.muted, maxWidth: 980 }}>
          {profile.tagline}
        </div>
      </div>
      <div style={{ display: "flex", fontSize: 26, color: t["brand-2"] }}>{new URL(siteUrl).host}</div>
    </div>,
    size,
  );
}
