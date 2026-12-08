import { createFileRoute, notFound } from "@tanstack/react-router";
import { ProductListing } from "@/components/site/ProductListing";
import { getCategory, images, products, replaceCatalogData } from "@/data/catalog";
import { getRetailCatalog } from "@/server/catalog-actions";
import { absolutePublicUrl } from "@/lib/seo";

const categoryMetadata: Record<string, { title: string; description: string }> = {
  all: {
    title: "Buy Plants & Gardening Products Online India | Aaradhya Rose Nursery",
    description:
      "Shop plants, seeds, pots, tools and gardening essentials online from Aaradhya Rose Nursery in Talegaon, Pune.",
  },
  plants: {
    title: "Buy Plants Online India | Indoor & Outdoor Plants Pune",
    description:
      "Browse nursery-grown indoor, outdoor, seasonal and bonsai plants from Aaradhya Rose Nursery in Talegaon, Pune.",
  },
  "indoor-plants": {
    title: "Indoor Plants Online Pune | Aaradhya Rose Nursery",
    description:
      "Buy indoor plants for homes, balconies and offices from Aaradhya Rose Nursery in Talegaon, Pune. Check light and care details before ordering.",
  },
  "outdoor-plants": {
    title: "Outdoor Plants Nursery Pune | Aaradhya Rose Nursery",
    description:
      "Shop outdoor plants suited to balconies, terraces and gardens from our plant nursery in Talegaon, Pune.",
  },
  "flowering-plants": {
    title: "Flower Plants & Rose Nursery Pune | Aaradhya Rose Nursery",
    description:
      "Browse flowering plants for Indian balconies and gardens from Aaradhya Rose Nursery in Talegaon, Pune.",
  },
  "bonsai-plants": {
    title: "Bonsai Plants Online Pune | Aaradhya Rose Nursery",
    description:
      "Browse bonsai plants and review their light, watering and placement needs before ordering from our Talegaon nursery.",
  },
  seeds: {
    title: "Buy Gardening Seeds Online India | Aaradhya Rose Nursery",
    description:
      "Shop flower, fruit, herb and seasonal gardening seeds online from Aaradhya Rose Nursery in Talegaon, Pune.",
  },
  "pots-planters": {
    title: "Pots & Planters Online Pune | Aaradhya Rose Nursery",
    description:
      "Shop pots and planters for indoor plants, balconies and gardens from Aaradhya Rose Nursery in Pune.",
  },
  "gardening-tools": {
    title: "Gardening Tools Online India | Aaradhya Rose Nursery",
    description:
      "Browse practical gardening tools for repotting, pruning and everyday plant care from our online gardening shop in Pune.",
  },
  "cocopeat-soil": {
    title: "Cocopeat & Potting Soil Online Pune | Aaradhya Rose Nursery",
    description:
      "Shop cocopeat and soil products for pots, seedlings and home gardens from Aaradhya Rose Nursery in Talegaon, Pune.",
  },
  "wholesale-products": {
    title: "Wholesale Plants Supplier India | Aaradhya Rose Nursery Pune",
    description:
      "Browse plants available for bulk enquiries from our wholesale plant nursery in Talegaon, Pune, Maharashtra.",
  },
};

function getCategoryMetadata(slug: string, title: string, blurb: string) {
  return (
    categoryMetadata[slug] ?? {
      title: `${title} Online | Aaradhya Rose Nursery Pune`,
      description: `${blurb} Browse current products from Aaradhya Rose Nursery in Talegaon, Pune.`,
    }
  );
}

export const Route = createFileRoute("/category/$slug")({
  loader: async ({ params }: { params: { slug: string } }) => {
    const catalog = await getRetailCatalog();
    replaceCatalogData(catalog.products, catalog.categories);
    const cat = getCategory(params.slug);
    if (!cat) throw notFound();
    return { catalog, title: cat.title, blurb: cat.blurb, slug: cat.slug };
  },
  head: ({ loaderData }: { loaderData?: { title: string; blurb: string; slug: string } }) => {
    const seo = loaderData
      ? getCategoryMetadata(loaderData.slug, loaderData.title, loaderData.blurb)
      : {
          title: "Shop Plants & Gardening Products | Aaradhya Rose Nursery",
          description: "Shop plants, seeds and gardening essentials from Talegaon, Pune.",
        };
    const canonical = absolutePublicUrl(`/category/${loaderData?.slug ?? ""}`);
    return {
      meta: [
        { title: seo.title },
        { name: "description", content: seo.description },
        { property: "og:title", content: seo.title },
        { property: "og:description", content: seo.description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: canonical },
        { property: "og:image", content: absolutePublicUrl(images.bannerSeasonal) },
        { name: "twitter:title", content: seo.title },
        { name: "twitter:description", content: seo.description },
        { name: "twitter:image", content: absolutePublicUrl(images.bannerSeasonal) },
      ],
      links: [{ rel: "canonical", href: canonical }],
      scripts: loaderData
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                itemListElement: [
                  {
                    "@type": "ListItem",
                    position: 1,
                    name: "Home",
                    item: absolutePublicUrl("/"),
                  },
                  {
                    "@type": "ListItem",
                    position: 2,
                    name: "Shop",
                    item: absolutePublicUrl("/category/all"),
                  },
                  { "@type": "ListItem", position: 3, name: loaderData.title },
                ],
              }),
            },
          ]
        : [],
    };
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { catalog } = Route.useLoaderData();
  replaceCatalogData(catalog.products, catalog.categories);
  const { slug } = Route.useParams();
  const cat = getCategory(slug);
  if (!cat) return null;
  const items = products.filter(cat.match).sort((a, b) => {
    if (slug !== "indoor-plants") return 0;
    return Number(b.isClientProduct) - Number(a.isClientProduct);
  });
  return (
    <>
      {slug === "offers" ? (
        <div className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-primary px-5 py-4 text-center text-primary-foreground">
            <p className="font-semibold">{items[0]?.offerName || "Special nursery offers"}</p>
            <p className="mt-1 text-sm">Active discounts are applied automatically in your cart.</p>
          </div>
        </div>
      ) : null}
      <ProductListing
        title={cat.title}
        blurb={cat.blurb}
        items={items}
        bannerImage={images.bannerSeasonal}
        crumbTrail={[{ label: "Shop", to: "/category/all" }, { label: cat.title }]}
      />
      <section className="border-t border-border bg-secondary/30">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <h2 className="font-display text-2xl text-leaf-deep">
              How to choose {cat.title.toLowerCase()}
            </h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              Start with the light available in your space, then compare watering needs, mature size
              and placement. Use the details on each product page to shortlist a suitable option,
              and contact the nursery if you need help with a larger order.
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
              <li>Check whether the product suits indoor, balcony or outdoor placement.</li>
              <li>Compare sunlight and watering needs with your daily routine.</li>
              <li>Confirm current availability and delivery options before ordering.</li>
            </ul>
          </div>
          <div>
            <h2 className="font-display text-2xl text-leaf-deep">Common buying questions</h2>
            <h3 className="mt-4 font-semibold text-foreground">Can I order for my home?</h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Yes. Retail customers can add available products to the cart and proceed to checkout.
            </p>
            <h3 className="mt-4 font-semibold text-foreground">Can I request a bulk quantity?</h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Yes. Nurseries, landscapers, offices and other businesses can request a wholesale
              quotation based on product, quantity and destination.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
