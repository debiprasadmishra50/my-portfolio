import { expect, test, type Locator } from "@playwright/test";
import { profile } from "@/content";

const { availability, booking, photoAlt } = profile;

async function expectBookingLink(link: Locator) {
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute("href", booking.url);
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", /noopener/);
  await expect(link).toHaveAttribute("rel", /noreferrer/);
}

test("home page shows the hero, photo placeholder and logs no console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));

  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Get in touch" }).first()).toBeEnabled();
  const portrait = page.getByRole("img", { name: photoAlt });
  await expect(portrait).toBeVisible();
  await expect.poll(() => portrait.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByRole("img", { name: /placeholder: photo goes here/ })).toHaveCount(0);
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

test.describe("availability and booking link", () => {
  test.describe("desktop", () => {
    test.use({ viewport: { width: 1280, height: 800 } });

    test("hero shows availability; header, hero, contact and footer link to the booking URL", async ({ page }) => {
      await page.goto("/");
      const name = new RegExp(`^${booking.label}`);

      const hero = page.locator("section[aria-labelledby='hero-title']");
      await expect(hero.getByText(availability.status)).toBeVisible();
      await expect(hero.getByText(availability.workMode, { exact: false }).first()).toBeVisible();

      await expectBookingLink(page.locator("body > header").getByRole("link", { name }));
      await expectBookingLink(hero.getByRole("link", { name }));
      const contact = page.locator("#contact");
      await contact.scrollIntoViewIfNeeded();
      await expectBookingLink(contact.getByRole("link", { name }));
      const footer = page.locator("body > footer");
      await footer.scrollIntoViewIfNeeded();
      await expectBookingLink(footer.getByRole("link", { name }));
    });
  });

  test.describe("mobile 375px", () => {
    test.use({ viewport: { width: 375, height: 800 } });

    test("header button is visible, the menu has no booking link; hero, contact and footer carry it", async ({ page }) => {
      await page.goto("/");
      const name = new RegExp(`^${booking.label}`);
      const header = page.locator("body > header");

      await expect(header.getByRole("link", { name })).toHaveCount(1);
      await expectBookingLink(header.getByRole("link", { name }));

      await page.getByRole("button", { name: "Open menu" }).click();
      await expect(page.locator("#mobile-menu")).toBeVisible();
      await expect(page.locator("#mobile-menu").getByRole("link", { name })).toHaveCount(0);
      await page.keyboard.press("Escape");
      await expect(page.locator("#mobile-menu")).toBeHidden();

      const hero = page.locator("section[aria-labelledby='hero-title']");
      await expect(hero.getByText(availability.status)).toBeVisible();
      await expectBookingLink(hero.getByRole("link", { name }));
      const contact = page.locator("#contact");
      await contact.scrollIntoViewIfNeeded();
      await expectBookingLink(contact.getByRole("link", { name }));
      const footer = page.locator("body > footer");
      await footer.scrollIntoViewIfNeeded();
      await expectBookingLink(footer.getByRole("link", { name }));
    });
  });
});

test.describe("theme switch in the mobile menu at 375px", () => {
  test.use({ viewport: { width: 375, height: 800 } });

  test("theme can be changed from the open menu and the header row has no theme switch", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await expect(page.getByRole("radiogroup", { name: "Theme" })).toHaveCount(0);

    await page.getByRole("button", { name: "Open menu" }).click();
    const group = page.getByRole("radiogroup", { name: "Theme" });
    await expect(group).toBeVisible();
    await group.getByRole("radio", { name: "Dark" }).click();
    await expect(group.getByRole("radio", { name: "Dark" })).toBeChecked();
    await expect(page.locator("html")).toHaveClass(/dark/);
  });
});

test.describe("availability bar", () => {
  const bar = (page: import("@playwright/test").Page) => page.getByRole("complementary", { name: "Availability" });

  test.describe("desktop", () => {
    test.use({ viewport: { width: 1280, height: 800 } });

    test("shows status, every engagement type and the booking link", async ({ page }) => {
      await page.goto("/");
      const region = bar(page);
      await expect(region).toBeVisible();
      await expect(region.getByText(availability.status)).toBeVisible();
      for (const engagement of availability.engagements) {
        await expect(region).toContainText(engagement);
      }
      await expect(region.getByText(availability.engagements.join(" · "))).toBeVisible();
      await expectBookingLink(region.getByRole("link", { name: new RegExp(`^${booking.label}`) }));
    });
  });

  test.describe("mobile 375px", () => {
    test.use({ viewport: { width: 375, height: 800 } });

    test("shows status and booking link, hides engagement types; skip link is the first Tab stop", async ({ page }) => {
      await page.goto("/");
      const region = bar(page);
      await expect(region).toBeVisible();
      await expect(region.getByText(availability.status)).toBeVisible();
      await expect(region.getByText(availability.engagements.join(" · "))).toBeHidden();
      await expectBookingLink(region.getByRole("link", { name: new RegExp(`^${booking.label}`) }));

      await page.keyboard.press("Tab");
      await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    });
  });
});

test.describe("hero CV downloads", () => {
  test("both CV links download PDFs that are served as application/pdf", async ({ page, request }) => {
    await page.goto("/");
    const hero = page.locator("section[aria-labelledby='hero-title']");
    for (const cv of profile.cvs) {
      const link = hero.getByRole("link", { name: new RegExp(`^${cv.label}`) });
      await expect(link).toBeVisible();
      await expect(link).toHaveAccessibleName(/\(PDF\)/);
      await expect(link).toHaveAttribute("href", cv.href);
      await expect(link).toHaveAttribute("download", "");

      const response = await request.get(cv.href);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("application/pdf");
    }
  });

  test("clicking a CV link starts a download of the PDF", async ({ page }) => {
    await page.goto("/");
    const cv = profile.cvs[0];
    const downloadPromise = page.waitForEvent("download");
    await page.locator("section[aria-labelledby='hero-title']").getByRole("link", { name: new RegExp(`^${cv.label}`) }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe(cv.href.replace(/^\//, ""));
  });
});
