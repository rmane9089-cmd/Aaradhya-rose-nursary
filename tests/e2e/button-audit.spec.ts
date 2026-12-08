import { expect, test, type Page } from "@playwright/test";

const requestedWidths = [320, 375, 390, 480, 768, 1024, 1280, 1440, 1920];
const representativeRoutes = [
  "/",
  "/category/all",
  "/product/aloe-vera",
  "/gifts",
  "/cart",
  "/login",
  "/register",
  "/track-order",
  "/wholesale",
];

async function waitForHydration(page: Page) {
  await page.waitForFunction(() => {
    const trigger = document.querySelector('button[aria-label="Open menu"]');
    return Boolean(trigger && Object.keys(trigger).some((key) => key.startsWith("__reactProps$")));
  });
}

async function expectUsableButtons(page: Page) {
  const issues = await page.locator("button").evaluateAll((buttons) =>
    buttons.flatMap((button, index) => {
      const element = button as HTMLButtonElement;
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      let ancestor = element.parentElement;
      let intentionallyScrolledOut = false;
      while (ancestor) {
        const ancestorStyle = getComputedStyle(ancestor);
        if (
          ancestor.scrollWidth > ancestor.clientWidth &&
          ["auto", "scroll"].includes(ancestorStyle.overflowX)
        ) {
          const ancestorRect = ancestor.getBoundingClientRect();
          const center = rect.left + rect.width / 2;
          intentionallyScrolledOut = center < ancestorRect.left || center > ancestorRect.right;
          break;
        }
        ancestor = ancestor.parentElement;
      }
      if (
        element.closest('[aria-hidden="true"]') ||
        intentionallyScrolledOut ||
        style.display === "none" ||
        style.visibility === "hidden" ||
        Number(style.opacity) === 0 ||
        rect.width === 0 ||
        rect.height === 0
      ) {
        return [];
      }
      const name =
        element.getAttribute("aria-label")?.trim() ||
        element.getAttribute("title")?.trim() ||
        element.textContent?.trim();
      const problems: string[] = [];
      if (!name) problems.push("has no accessible name");
      if (rect.left < -1 || rect.right > innerWidth + 1) problems.push("extends outside viewport");
      if (element.scrollWidth > element.clientWidth + 1) problems.push("clips horizontally");
      if (element.scrollHeight > element.clientHeight + 1) problems.push("clips vertically");
      return problems.map((problem) => `button ${index} (${name || "unnamed"}) ${problem}`);
    }),
  );
  expect(issues).toEqual([]);
}

test.describe("button layout audit", () => {
  for (const width of requestedWidths) {
    test(`${width}px keeps catalog actions visible and aligned`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== "chromium", "The full viewport matrix runs once.");
      await page.setViewportSize({ width, height: width < 768 ? 900 : 1000 });
      await page.goto("/category/all");
      await waitForHydration(page);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        ),
      ).toBe(true);
      await expectUsableButtons(page);
      await page.screenshot({
        path: `output/playwright/button-audit/catalog-${width}.png`,
        fullPage: true,
      });
    });
  }
});

test("representative pages expose named, unclipped buttons", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium", "The route inventory runs once.");
  testInfo.setTimeout(90_000);
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of representativeRoutes) {
      await page.goto(route);
      await expectUsableButtons(page);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        ),
        `${route} overflows at ${width}px`,
      ).toBe(true);
    }
  }
});

test("mobile menu actions align and navigation controls work", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await waitForHydration(page);
  await page.getByRole("button", { name: "Open menu" }).click();
  const mobileMenu = page.getByRole("dialog", { name: "Mobile navigation" });
  const retail = mobileMenu.getByRole("link", { name: "Retail Shop" });
  const wholesale = mobileMenu.getByRole("link", { name: "Wholesale Enquiry" });
  await expect(retail).toBeVisible();
  await expect(wholesale).toBeVisible();
  const [retailBox, wholesaleBox] = await Promise.all([
    retail.boundingBox(),
    wholesale.boundingBox(),
  ]);
  expect(retailBox?.y).toBeCloseTo(wholesaleBox?.y ?? 0, 0);
  expect(retailBox?.height).toBeCloseTo(wholesaleBox?.height ?? 0, 0);
  await page.getByRole("button", { name: "Plants" }).click();
  await expect(mobileMenu.getByRole("link", { name: "Indoor Plants", exact: true })).toBeVisible();
  await mobileMenu.getByRole("button", { name: "Close menu", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Mobile navigation" })).toBeHidden();
});

test("product card, quick view, wishlist, cart and quantity controls work", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/category/all");
  await waitForHydration(page);
  const firstCard = page.locator("article").first();
  if (await page.evaluate(() => matchMedia("(hover: hover)").matches)) {
    await firstCard.hover();
  }
  await firstCard.getByRole("button", { name: "Quick View" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();

  const wishlist = firstCard.locator("button[aria-pressed]").first();
  await expect(wishlist).toHaveAccessibleName("Add to wishlist");
  await wishlist.click();
  await expect(wishlist).toHaveAttribute("aria-pressed", "true");
  await expect(wishlist).toHaveAccessibleName("Remove from wishlist");
  await expect(firstCard.getByRole("button", { name: "Decrease quantity" })).toBeDisabled();
  await firstCard.getByRole("button", { name: "Increase quantity" }).click();
  await expect(firstCard.getByText("2", { exact: true })).toBeVisible();
  await firstCard.getByRole("button", { name: "Add", exact: true }).click();
  await expect(firstCard.getByRole("button", { name: "Added" })).toBeVisible();

  await page.getByRole("link", { name: "Shopping cart" }).click();
  await expect(page.getByRole("heading", { name: "Shopping Cart" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Decrease" }).first()).toBeEnabled();
  await page.getByRole("button", { name: "Increase" }).first().click();
});

test("keyboard focus is visible on primary actions", async ({ page }) => {
  await page.goto("/login");
  const submit = page.getByRole("button", { name: "Sign in and continue" });
  await submit.focus();
  const outline = await submit.evaluate((button) => {
    const style = getComputedStyle(button);
    return { style: style.outlineStyle, width: style.outlineWidth };
  });
  expect(outline.style).not.toBe("none");
  expect(Number.parseFloat(outline.width)).toBeGreaterThanOrEqual(2);
});

test("credential forms never expose passwords through GET fallbacks", async ({ page }) => {
  for (const route of [
    "/login",
    "/register",
    "/reset-password?token=audit-token",
    "/wholesale/login",
    "/wholesale/register",
    "/wholesale/reset-password?token=audit-token",
    "/admin/login",
  ]) {
    await page.goto(route);
    const password = page.locator('input[type="password"]').first();
    await expect(password).toBeAttached();
    await expect(password.locator("xpath=ancestor::form")).toHaveAttribute("method", "post");
  }
});

test("admin navigation and action buttons remain usable", async ({ page }, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium",
    "The authenticated admin audit runs once in Chromium.",
  );
  const email = process.env["ADMIN_AUDIT_EMAIL"];
  const password = process.env["ADMIN_AUDIT_PASSWORD"];
  test.skip(!email || !password, "Set the isolated audit-admin credentials to exercise the panel.");

  await page.goto("/admin/login");
  await waitForHydration(page);
  await page.getByLabel("Email").fill(email!);
  await page.getByLabel("Password").fill(password!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/admin\/?$/, { timeout: 20_000 });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  for (const tab of ["Retail Customers", "Products", "Categories", "Offers", "Settings"]) {
    await page.getByRole("button", { name: tab, exact: true }).click();
    await expectUsableButtons(page);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
      `${tab} causes page-level horizontal overflow`,
    ).toBe(true);

    if (["Products", "Categories", "Offers"].includes(tab)) {
      const singular = { Products: "product", Categories: "category", Offers: "offer" }[tab]!;
      await page.getByRole("button", { name: `Add ${singular}` }).click();
      await expect(page.getByRole("button", { name: "Save" })).toBeVisible();
      await expectUsableButtons(page);
      await page.getByRole("button", { name: "Cancel" }).click();
    }
  }
});
