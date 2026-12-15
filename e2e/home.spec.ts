import { expect, test } from "@playwright/test";

test("home page shows the hero, photo placeholder and logs no console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));

  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Get in touch" }).first()).toBeEnabled();
  await expect(page.getByRole("img", { name: /placeholder: photo goes here/ })).toBeVisible();
  expect(errors).toEqual([]);
});

test("unknown route shows the not-found page", async ({ page }) => {
  const response = await page.goto("/does-not-exist");

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading").first()).toBeVisible();
});

test.describe("desktop header navigation", () => {
  test("links scroll to Projects, Skills and Contact", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Sections" }).first();
    for (const [label, id] of [
      ["Projects", "projects"],
      ["Skills", "skills"],
      ["Contact", "contact"],
    ] as const) {
      await nav.getByRole("link", { name: label }).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(page.locator(`#${id}`)).toBeInViewport();
      await expect(nav.getByRole("link", { name: label })).toHaveAttribute("aria-current", "true");
    }
  });
});

test.describe("mobile menu at 375px", () => {
  test.use({ viewport: { width: 375, height: 800 } });

  test("opens, navigates and closes; Escape also closes", async ({ page }) => {
    await page.goto("/");
    const open = page.getByRole("button", { name: "Open menu" });
    await expect(open).toBeVisible();
    await expect(page.locator("#mobile-menu")).toBeHidden();

    for (const [label, id] of [
      ["Projects", "projects"],
      ["Skills", "skills"],
      ["Contact", "contact"],
    ] as const) {
      await page.getByRole("button", { name: "Open menu" }).click();
      await expect(page.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");
      await page.locator("#mobile-menu").getByRole("link", { name: label }).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect(page.locator("#mobile-menu")).toBeHidden();
      await expect(page.locator(`#${id}`)).toBeInViewport();
    }

    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.locator("#mobile-menu")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("#mobile-menu")).toBeHidden();
  });

  test("page has no horizontal scroll", async ({ page }) => {
    await page.goto("/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe("back to top", () => {
  test("hidden at top, shown past About, hidden at footer, returns to top", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    // The floating link carries aria-label; the footer link has visible text, so the label lookup is unique.
    const floating = page.getByLabel("Back to top");
    await expect(floating).toHaveCount(1);

    // Hidden state is `inert` + transparent, not removed.
    await expect(floating).toHaveJSProperty("inert", true);
    await expect(floating).toHaveCSS("opacity", "0");

    await page.locator("#projects").scrollIntoViewIfNeeded();
    await expect(floating).toHaveJSProperty("inert", false);
    await expect(floating).toHaveCSS("opacity", "1");

    await page.locator("body > footer").scrollIntoViewIfNeeded();
    await expect(floating).toHaveJSProperty("inert", true);

    await page.locator("#projects").scrollIntoViewIfNeeded();
    await expect(floating).toHaveJSProperty("inert", false);
    await floating.click();
    await expect(page).toHaveURL(/#top$/);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(50);
    await expect(floating).toHaveJSProperty("inert", true);
  });
});

test.describe("contact section", () => {
  test("lists LinkedIn, GitHub, Gumroad and Built by Architect links", async ({ page }) => {
    await page.goto("/");
    const contact = page.locator("#contact");
    await contact.scrollIntoViewIfNeeded();
    for (const [name, href] of [
      [/LinkedIn/, "linkedin.com/in/mishra-dp"],
      [/GitHub/, "github.com/debiprasadmishra50"],
      [/Gumroad/, "gumroad.com"],
      [/Built by Architect/, "linkedin.com/company/built-by-architect"],
    ] as const) {
      const link = contact.getByRole("link", { name }).first();
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute("href", new RegExp(href.replace(/\./g, "\\.")));
    }
  });
});
