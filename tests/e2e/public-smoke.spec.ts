import { expect, test } from "@playwright/test";

test("home page loads its prioritized hero without broken images", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const hero = page.locator('[aria-label="Featured collections"] img').first();
  await expect(hero).toBeVisible();
  await expect(hero).toHaveAttribute("fetchpriority", "high");
  await expect
    .poll(() => hero.evaluate((image) => image.complete && image.naturalWidth > 0))
    .toBe(true);
});

test("login exposes the secure retail recovery flow", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Customer Login" })).toBeVisible();
  const resetLink = page.getByRole("link", { name: "Forgot password?" });
  await expect(resetLink).toHaveAttribute("href", "/reset-password");
  await page.goto("/reset-password");
  await expect(page.getByRole("button", { name: "Request secure link" })).toBeVisible();
});

test("cancellation policy states the 24-hour prepaid refund rule", async ({ page }) => {
  await page.goto("/cancellation-policy");
  await expect(page.getByRole("heading", { name: /Cancellation Policy/i })).toBeVisible();
  await expect(page.getByText(/within 24 hours/i).first()).toBeVisible();
  await expect(page.getByText(/full amount paid will be refunded/i).first()).toBeVisible();
});

test("mobile product page remains usable without horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/product/aloe-vera");
  await expect(page.getByRole("button", { name: "Buy Now" }).last()).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(overflow).toBe(false);
});

test("unknown public routes return a real 404", async ({ page }) => {
  const response = await page.goto("/this-route-must-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});
