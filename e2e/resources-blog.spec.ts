import { test, expect } from "./fixtures";

test("free resources and blog pages link through and open a prompt menu", async ({ page }) => {
  await page.goto("/resources");
  await expect(page.getByRole("heading", { name: "Checklists you can run tonight." })).toBeVisible();
  await page.getByRole("link", { name: "Public exposure review" }).click();
  await expect(page).toHaveURL(/\/resources\/public-exposure-review$/);
  await expect(page.getByRole("heading", { name: "Checklist" })).toBeVisible();
  await page.getByRole("button", { name: "Actions" }).click();
  const menu = page.getByRole("menu");
  await expect(menu.getByRole("menuitem", { name: "Open in Claude" })).toHaveAttribute("href", /claude\.ai\/new\?q=/);
  await expect(menu.getByRole("menuitem", { name: "Open in ChatGPT" })).toHaveAttribute("href", /chatgpt\.com\/\?q=/);
  await expect(menu.getByRole("menuitem", { name: "Copy as markdown" })).toBeVisible();
  await expect(menu.getByRole("menuitem", { name: "Copy for an agent" })).toBeVisible();
  await page.keyboard.press("Escape");

  await page.goto("/blog");
  await expect(page.getByRole("heading", { name: "Notes from the review desk." })).toBeVisible();
  await expect(page.getByRole("link", { name: "The Docker socket is root on the host" })).toBeVisible();
  await page.getByRole("link", { name: "Review Terraform before you merge" }).click();
  await expect(page).toHaveURL(/\/blog\/review-terraform-before-you-merge$/);
  await page.getByRole("link", { name: "Wildcard IAM review" }).click();
  await expect(page).toHaveURL(/\/resources\/wildcard-iam-review$/);
});

test("the Kubernetes single point of failure resource states its limits and links the reviewers", async ({ page }) => {
  await page.goto("/resources/kubernetes-single-point-of-failure-review");
  await expect(page.getByRole("heading", { level: 1, name: "Kubernetes single point of failure review" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "What the review reads, and what it does not prove" })).toBeVisible();
  await expect(page.getByText("It does not prove the service survives one")).toBeVisible();
  await expect(page.getByRole("link", { name: "Probe and limit reviewer" })).toHaveAttribute("href", "/bot-directory/01a1118c-8e3e-73ae-bd39-9fee3949f337");
  await expect(page.getByRole("link", { name: "MCP config" })).toHaveAttribute("href", "/mcp-config");
  await expect(page.getByRole("button", { name: "Actions" })).toBeVisible();
});

test("the linter comparison resource links the linter check lists", async ({ page }) => {
  await page.goto("/resources/kubernetes-spof-linter-or-ai-review");
  await expect(page.getByRole("heading", { level: 1, name: "Kubernetes SPOF check: linter or AI review" })).toBeVisible();
  await expect(page.getByRole("link", { name: "kube-score check list" })).toHaveAttribute("href", "https://github.com/zegl/kube-score/blob/master/README_CHECKS.md");
  await expect(page.getByRole("link", { name: "Kubernetes single point of failure review" }).first()).toHaveAttribute("href", "/resources/kubernetes-single-point-of-failure-review");
});
