import { expect, test } from "@playwright/test";

const html = (page: import("@playwright/test").Page) => page.locator("html");

test.describe("theme", () => {
  test("choice persists across reload with the theme applied before first paint", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await expect(html(page)).not.toHaveClass(/dark/);

    await page.getByRole("radio", { name: "Dark" }).click();
    await expect(page.getByRole("radio", { name: "Dark" })).toBeChecked();
    await expect(html(page)).toHaveClass(/dark/);

    await page.reload({ waitUntil: "domcontentloaded" });
    // The inline head script must have set the class by DOMContentLoaded, before hydration.
    expect(await page.evaluate(() => document.documentElement.classList.contains("dark"))).toBe(true);
    await expect(page.getByRole("radio", { name: "Dark" })).toBeChecked();

    await page.getByRole("radio", { name: "Light" }).click();
    await expect(html(page)).not.toHaveClass(/dark/);
    await page.reload({ waitUntil: "domcontentloaded" });
    expect(await page.evaluate(() => document.documentElement.classList.contains("dark"))).toBe(false);
    await expect(page.getByRole("radio", { name: "Light" })).toBeChecked();
  });

  test("system follows the OS scheme", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    await expect(page.getByRole("radio", { name: "System" })).toBeChecked();
    await expect(html(page)).toHaveClass(/dark/);

    await page.emulateMedia({ colorScheme: "light" });
    await expect(html(page)).not.toHaveClass(/dark/);

    await page.getByRole("radio", { name: "Dark" }).click();
    await page.getByRole("radio", { name: "System" }).click();
    await expect(page.getByRole("radio", { name: "System" })).toBeChecked();
    await expect(html(page)).not.toHaveClass(/dark/);
  });

  test("arrow keys move through the theme options (failure path: invalid stored value falls back to system)", async ({
    page,
  }) => {
    await page.addInitScript(() => localStorage.setItem("theme", "bogus"));
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    const system = page.getByRole("radio", { name: "System" });
    await expect(system).toBeChecked();

    await system.focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("radio", { name: "Light" })).toBeChecked();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("radio", { name: "Dark" })).toBeChecked();
    await expect(html(page)).toHaveClass(/dark/);
  });
});
