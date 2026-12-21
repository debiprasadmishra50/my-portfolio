import { expect, test, type Page } from "@playwright/test";

const SLUG = "architecture-review";
const TITLE = "Architecture & code review";
const SUCCESS = "Thanks, your request was sent.";

async function mockQuote(page: Page, status: number, bodies: unknown[] = []) {
  await page.route("**/api/quote", async (route) => {
    bodies.push(route.request().postDataJSON());
    await route.fulfill({ status, contentType: "application/json", body: JSON.stringify({ ok: status === 200 }) });
  });
}

async function fillRest(page: Page) {
  await page.getByLabel("Name", { exact: true }).fill("Ada Lovelace");
  await page.getByLabel("Email", { exact: true }).fill("ada@example.com");
  await page.getByLabel("Budget (USD)").selectOption("5k-10k");
  await page.getByLabel("Timeline").selectOption("1-3-months");
  await page.getByLabel("What do you need?").fill("We need a review of our service boundaries.");
}

test("service page CTA preselects the service and a submit succeeds", async ({ page }) => {
  const bodies: unknown[] = [];
  await mockQuote(page, 200, bodies);
  await page.goto(`/services/${SLUG}`);
  await page.getByRole("link", { name: "Request a quote" }).last().click();

  await expect(page).toHaveURL(new RegExp(`/request-quote\\?service=${SLUG}`));
  await expect(page.getByRole("combobox", { name: "Service" })).toHaveValue(TITLE);
  await fillRest(page);
  await page.getByRole("button", { name: "Send request" }).click();

  await expect(page.getByText(SUCCESS)).toBeVisible();
  expect(bodies).toHaveLength(1);
  expect(bodies[0]).toMatchObject({ service: SLUG, budget: "5k-10k", timeline: "1-3-months", email: "ada@example.com" });
});

test("direct visit: search, pick by keyboard, submit; invalid slug leaves it empty", async ({ page }) => {
  const bodies: unknown[] = [];
  await mockQuote(page, 200, bodies);
  await page.goto("/request-quote?service=nope");
  const combo = page.getByRole("combobox", { name: "Service" });
  await expect(combo).toHaveValue("");

  await combo.click();
  await combo.pressSequentially("code review");
  await expect(page.getByRole("listbox", { name: "Service" }).getByRole("option")).toHaveCount(1);
  await combo.press("ArrowDown");
  await combo.press("Enter");
  await expect(combo).toHaveValue(TITLE);

  await fillRest(page);
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByText(SUCCESS)).toBeVisible();
  expect(bodies[0]).toMatchObject({ service: SLUG });
});

test("a server error shows the error and keeps the input", async ({ page }) => {
  await mockQuote(page, 500);
  await page.goto(`/request-quote?service=${SLUG}`);
  await expect(page.getByRole("combobox", { name: "Service" })).toHaveValue(TITLE);
  await fillRest(page);
  await page.getByRole("button", { name: "Send request" }).click();

  await expect(page.getByText("Your request couldn't be sent.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Email it to me instead" })).toHaveAttribute("href", /^mailto:/);
  await expect(page.getByLabel("Name", { exact: true })).toHaveValue("Ada Lovelace");
  await expect(page.getByLabel("What do you need?")).toHaveValue("We need a review of our service boundaries.");
  await expect(page.getByRole("combobox", { name: "Service" })).toHaveValue(TITLE);
});
