import { createFileRoute } from "@tanstack/react-router";
import { ProductListing } from "@/components/site/ProductListing";
import { images, products, replaceCatalogData } from "@/data/catalog";
import { getRetailCatalog } from "@/server/catalog-actions";

export const Route = createFileRoute("/search")({
  loader: () => getRetailCatalog(),
  validateSearch: (search: Record<string, unknown>) => ({ q: String(search["q"] ?? "") }),
  head: () => ({
    meta: [
      { title: "Search Results | Aaradhya Rose Nursery" },
      {
        name: "description",
        content: "Search plants, seeds, pots and gardening products at Aaradhya Rose Nursery.",
      },
      { property: "og:title", content: "Search | Aaradhya Rose Nursery" },
      { property: "og:description", content: "Find the right plant for your home or business." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SearchPage,
});

function SearchPage() {
  const catalog = Route.useLoaderData();
  replaceCatalogData(catalog.products, catalog.categories);
  const { q } = Route.useSearch();
  const term = q.toLowerCase();
  const items = products.filter(
    (p) => p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term),
  );
  return (
    <ProductListing
      title={`Results for “${q}”`}
      blurb={`${items.length} matching products from our nursery catalogue.`}
      items={items}
      bannerImage={images.bannerSeasonal}
      crumbTrail={[{ label: "Search" }]}
    />
  );
}
