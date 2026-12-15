import { expect, test } from "@playwright/test";
import { siteUrl } from "@/lib/site";

test("expected origin is a real production origin, not localhost", () => {
  expect(siteUrl).toMatch(/^https:\/\//);
  expect(siteUrl).not.toContain("localhost");
  expect(siteUrl.endsWith("/")).toBe(false);
});

test.describe("SEO metadata", () => {
  // Crawlers read the served HTML, so this fetches it directly instead of driving a browser.
  test("home head: canonical, og:url, JSON-LD url, absolute images, twitter card", async ({ request, baseURL }) => {
    const res = await request.get("/");
    expect(res.status()).toBe(200);
    const html = await res.text();
    const tag = (re: RegExp) => html.match(re)?.[1];

    expect(tag(/<link rel="canonical" href="([^"]*)"/)).toBe(siteUrl);
    expect(tag(/<meta property="og:url" content="([^"]*)"/)).toBe(siteUrl);
    expect(tag(/<meta name="twitter:card" content="([^"]*)"/)).toBe("summary_large_image");

    // The dev server emits file-convention social images (og:image, twitter:image) on the local origin:
    // getSocialImageMetadataBaseFallback in next/dist/lib/metadata/resolvers/resolve-url.js, NODE_ENV=development.
    // So the origin check applies only when the page is not served from localhost (the production build).
    // In every case the URL must be absolute, point at /opengraph-image and serve a PNG.
    const servedLocally = ["localhost", "127.0.0.1"].includes(new URL(baseURL!).hostname);
    for (const [name, re] of [
      ["og:image", /<meta property="og:image" content="([^"]*)"/],
      ["twitter:image", /<meta name="twitter:image" content="([^"]*)"/],
    ] as const) {
      const content = tag(re);
      expect(content, name).toBeTruthy();
      const image = new URL(content!); // throws unless absolute
      expect(image.pathname, name).toBe("/opengraph-image");
      if (!servedLocally) expect(image.origin, name).toBe(siteUrl);
      const imageRes = await request.get(`${image.pathname}${image.search}`);
      expect(imageRes.status(), name).toBe(200);
      expect(imageRes.headers()["content-type"], name).toContain("image/png");
    }

    const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    expect(blocks.length).toBeGreaterThan(0);
    const urls = blocks.flatMap((text) => {
      const data = JSON.parse(text);
      return (Array.isArray(data) ? data : [data]).map((d) => d.url).filter(Boolean);
    });
    expect(urls).toContain(siteUrl);
    for (const url of urls) expect(url).not.toContain("localhost");
  });

  test("robots.txt and sitemap.xml point at the site origin", async ({ request }) => {
    const robots = await request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    const robotsText = await robots.text();
    expect(robotsText).toContain(`Sitemap: ${siteUrl}/sitemap.xml`);
    expect(robotsText).not.toContain("localhost");

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    const xml = await sitemap.text();
    expect(xml).toContain(`<loc>${siteUrl}/</loc>`);
    expect(xml).not.toContain("localhost");
  });

  test("/opengraph-image serves a PNG", async ({ request }) => {
    const res = await request.get("/opengraph-image");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("image/png");
  });
});
