import { expect, test } from "@playwright/test";
import { architectures, projects } from "@/content";

const rag = architectures.find((a) => a.id === "rag")!;
const ragProject = projects.find((p) => p.slug === rag.projectSlug)!;

test("architecture tabs: order, selection, click, keyboard, project link", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));

  await page.goto("/");

  const tabs = page.getByRole("tab");
  await expect(tabs).toHaveText(["Distributed", "Agentic AI", "RAG", "Web3"]);
  await expect(page.getByRole("tab", { name: "Distributed" })).toHaveAttribute("aria-selected", "true");

  await page.getByRole("tab", { name: "RAG" }).click();
  await expect(page.getByRole("tab", { name: "RAG" })).toHaveAttribute("aria-selected", "true");
  const panel = page.getByRole("tabpanel");
  await expect(panel).toBeVisible();
  await expect(panel.getByRole("img", { name: /ingest/i })).toBeVisible();
  await expect(panel.getByRole("img", { name: /query/i })).toBeVisible();

  // keyboard: from RAG, ArrowRight -> Web3, ArrowRight wraps -> Distributed
  await page.getByRole("tab", { name: "RAG" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Web3" })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Distributed" })).toHaveAttribute("aria-selected", "true");

  // project link on the RAG tab lands on the project section
  await page.getByRole("tab", { name: "RAG" }).click();
  await page.getByRole("tabpanel").getByRole("link", { name: new RegExp(ragProject.title) }).click();
  await expect(page).toHaveURL(new RegExp(`#${ragProject.slug}-title$`));
  await expect(page.locator(`#${ragProject.slug}-title`)).toBeVisible();

  expect(errors).toEqual([]);
});
