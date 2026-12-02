import { createFileRoute } from "@tanstack/react-router";
import { blogs, bundledProducts } from "@/data/catalog";
import { db } from "@/server/db";
import { getPublicAppUrl } from "@/server/runtime-config";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        let products: Array<{ slug: string; created_at?: string }>;
        let categories: Array<{ slug: string }>;
        try {
          [products, categories] = await Promise.all([
            db
              .prepare("SELECT slug,created_at FROM products WHERE active=1 AND deleted_at IS NULL")
              .all<{ slug: string; created_at: string }>(),
            db
              .prepare(
                "SELECT slug FROM product_categories WHERE active=1 ORDER BY sort_order,name",
              )
              .all<{ slug: string }>(),
          ]);
        } catch {
          products = bundledProducts.map(({ slug }) => ({ slug }));
          categories = [...new Set(bundledProducts.map(({ categorySlug }) => categorySlug))].map(
            (slug) => ({ slug }),
          );
        }
        const origin = getPublicAppUrl();
        const staticPaths = [
          "",
          "/about",
          "/blogs",
          "/bulk-quote",
          "/contact",
          "/faqs",
          "/gifts",
          "/services",
          "/wholesale",
          "/wholesale/register",
          "/shipping-policy",
          "/return-policy",
          "/cancellation-policy",
          "/privacy-policy",
          "/terms",
        ];
        const entries = [
          ...staticPaths.map((path) => ({ path, lastmod: undefined })),
          ...categories.map(({ slug }) => ({
            path: `/category/${encodeURIComponent(slug)}`,
            lastmod: undefined,
          })),
          ...products.map(({ slug, created_at }) => ({
            path: `/product/${encodeURIComponent(slug)}`,
            lastmod: created_at ? new Date(created_at).toISOString().slice(0, 10) : undefined,
          })),
          ...blogs.map(({ slug }) => ({
            path: `/blogs/${encodeURIComponent(slug)}`,
            lastmod: undefined,
          })),
        ];
        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    ({ path, lastmod }) =>
      `  <url><loc>${origin}${path || "/"}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</url>`,
  )
  .join("\n")}
</urlset>`;
        return new Response(xml, {
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=3600, s-maxage=86400",
          },
        });
      },
    },
  },
});
