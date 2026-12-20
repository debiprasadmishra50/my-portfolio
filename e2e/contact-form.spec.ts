import { expect, test, type Page } from "@playwright/test";

const visitor = {
  Name: "Ada Lovelace",
  Email: "ada@example.com",
  Subject: "Hello & welcome",
  Message: "I would like to talk about a project.\nSecond line.",
};

async function openForm(page: Page) {
  await page.goto("/#contact");
  await expect(page.getByRole("button", { name: "Send message" })).toBeVisible();
}

async function fillForm(page: Page) {
  for (const [label, value] of Object.entries(visitor)) {
    await page.getByLabel(label, { exact: true }).fill(value);
  }
}

test("a valid submit shows the success message and clears the form", async ({ page }) => {
  const requests: string[] = [];
  await page.route("**/api/contact", async (route) => {
    requests.push(route.request().method());
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) });
  });
  await openForm(page);
  await fillForm(page);
  await page.getByRole("button", { name: "Send message" }).click();

  await expect(page.getByText("Thanks, your message was sent.")).toBeVisible();
  for (const label of Object.keys(visitor)) {
    await expect(page.getByLabel(label, { exact: true })).toHaveValue("");
  }
  expect(requests).toEqual(["POST"]);
});

test("a server failure shows the error and a URL-encoded mailto fallback", async ({ page }) => {
  await page.route("**/api/contact", (route) =>
    route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ ok: false }) }),
  );
  await openForm(page);
  await fillForm(page);
  await page.getByRole("button", { name: "Send message" }).click();

  await expect(page.getByText("Your message couldn't be sent.")).toBeVisible();
  const fallback = page.getByRole("link", { name: "Email it to me instead" });
  await expect(fallback).toBeVisible();
  const href = await fallback.getAttribute("href");
  expect(href).toMatch(/^mailto:/);
  expect(href).toContain(`subject=${encodeURIComponent(visitor.Subject)}`);
  expect(href).toContain(encodeURIComponent(visitor.Message));
  expect(href).not.toMatch(/\s/);
  await expect(page.getByLabel("Name", { exact: true })).toHaveValue(visitor.Name);
});

test("submitting empty shows per-field errors and sends no request", async ({ page }) => {
  let requests = 0;
  await page.route("**/api/contact", async (route) => {
    requests += 1;
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) });
  });
  await openForm(page);
  await page.getByRole("button", { name: "Send message" }).click();

  await expect(page.getByText("Enter your name (up to 100 characters).")).toBeVisible();
  await expect(page.getByText("Enter a valid email address, like name@example.com.")).toBeVisible();
  await expect(page.getByText("Enter a subject (up to 150 characters).")).toBeVisible();
  await expect(page.getByText("Write a message of at least 10 characters (up to 5,000).")).toBeVisible();
  await expect(page.getByText("Thanks, your message was sent.")).toHaveCount(0);
  expect(requests).toBe(0);
});
