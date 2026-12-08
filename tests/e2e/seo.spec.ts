import { expect, test, type Page } from "@playwright/test";

const jsonLd = async (page: Page) =>
  page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((scripts: HTMLScriptElement[]) =>
      scripts.map((script) => JSON.parse(script.textContent || "{}")),
    );

test("homepage renders unique metadata and business entities", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("Buy Plants Online India | Aaradhya Rose Nursery, Pune");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /Shop indoor plants, outdoor plants, seeds and gardening essentials/,
  );
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /^https?:\/\//);

  const schemas = await jsonLd(page);
  const graphTypes = schemas.flatMap((schema: { "@graph"?: Array<{ "@type": unknown }> }) =>
    (schema["@graph"] ?? []).map((item) => item["@type"]),
  );
  expect(graphTypes).toContain("WebSite");
  expect(graphTypes.some((type) => Array.isArray(type) && type.includes("LocalBusiness"))).toBe(
    true,
  );
});

test("category and product pages expose crawlable content and dynamic schema", async ({ page }) => {
  await page.goto("/category/indoor-plants");

  await expect(page).toHaveTitle("Indoor Plants Online Pune | Aaradhya Rose Nursery");
  await expect(page.getByRole("heading", { level: 1, name: "Indoor Plants" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "How to choose indoor plants" })).toBeVisible();

  const firstProduct = page.locator('a[href^="/product/"]').first();
  await expect(firstProduct).toBeVisible();
  await firstProduct.click();

  const schemas = await jsonLd(page);
  const product = schemas.find((schema: { "@type"?: string }) => schema["@type"] === "Product");
  expect(product).toMatchObject({
    "@type": "Product",
    name: expect.any(String),
    sku: expect.any(String),
    image: expect.any(Array),
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: expect.any(Number),
      availability: expect.stringMatching(/^https:\/\/schema.org\//),
    },
  });
  expect(product.aggregateRating).toBeUndefined();
});

test("blog schema, private noindex and discovery files are valid", async ({ page, request }) => {
  await page.goto("/blogs/best-indoor-plants-for-indian-homes");
  const schemas = await jsonLd(page);
  const blog = schemas
    .flatMap((schema: { "@graph"?: unknown[] }) => schema["@graph"] ?? [])
    .find((schema: { "@type"?: string }) => schema["@type"] === "BlogPosting");
  expect(blog).toMatchObject({
    headline: "Best Indoor Plants for Indian Homes",
    datePublished: "2026-07-12",
  });

  await page.goto("/admin");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex,nofollow");

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  const sitemapText = await sitemap.text();
  expect(sitemapText).toContain("/category/indoor-plants");
  expect(sitemapText).toContain("/blogs/best-indoor-plants-for-indian-homes");
  expect(sitemapText).not.toContain("/wholesale/register");

  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toContain("Disallow: /admin");
});
