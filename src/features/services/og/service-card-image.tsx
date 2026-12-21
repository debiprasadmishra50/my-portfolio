import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { readCssTokens } from "@/lib/css-tokens";
import { siteUrl } from "@/lib/site";

export const ogSize = { width: 1200, height: 630 };

type ServiceCardImageProps = { eyebrow: string; title: string; text: string; footer: string };

/** Build-time 1200x630 link-preview card for the services pages, in the dark theme's tokens from globals.css. */
export async function serviceCardImage({ eyebrow, title, text, footer }: ServiceCardImageProps): Promise<ImageResponse> {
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
        padding: "64px 80px",
        background: `linear-gradient(135deg, ${t.bg} 0%, ${t["surface-2"]} 100%)`,
        color: t.ink,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ display: "flex", height: 8, width: 120, borderRadius: 4, background: `linear-gradient(90deg, ${t.brand}, ${t["brand-2"]})` }} />
        <div style={{ display: "flex", fontSize: 24, letterSpacing: 4, textTransform: "uppercase", color: t.brand }}>{eyebrow}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: 68, fontWeight: 700, letterSpacing: -2, lineHeight: 1.08, maxWidth: 1040 }}>{title}</div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 28, lineHeight: 1.4, color: t.muted, maxWidth: 1000 }}>{text}</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26 }}>
        <div style={{ display: "flex", color: t.ink }}>{footer}</div>
        <div style={{ display: "flex", color: t["brand-2"] }}>{new URL(siteUrl).host}</div>
      </div>
    </div>,
    ogSize,
  );
}
