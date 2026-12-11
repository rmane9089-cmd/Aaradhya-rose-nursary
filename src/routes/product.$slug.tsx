import { useEffect, useState } from "react";
import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { Heart, Share2, ShieldCheck, ShoppingCart, Truck } from "lucide-react";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { Stars } from "@/components/site/Stars";
import { ProductCarousel } from "@/components/site/ProductCarousel";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { getProduct, products, replaceCatalogData } from "@/data/catalog";
import { getProductCatalog } from "@/server/catalog-actions";
import { inr, useStore } from "@/lib/store";
import { toast } from "sonner";
import { absolutePublicUrl } from "@/lib/seo";

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ params }: { params: { slug: string } }) => {
    const catalog = await getProductCatalog({ data: { slug: params.slug } });
    replaceCatalogData(catalog.products, catalog.categories);
    const p = getProduct(params.slug);
    if (!p) throw notFound();
    return {
      catalog,
      id: p.id,
      name: p.name,
      description: p.description,
      slug: p.slug,
      image: p.gallery[0] || p.image,
      category: p.category,
      categorySlug: p.categorySlug,
      price: p.price,
      inStock: p.inStock,
      rating: p.rating,
      reviews: p.reviews,
    };
  },
  head: ({
    loaderData,
  }: {
    loaderData?: {
      id: string;
      name: string;
      description: string;
      slug: string;
      image: string;
      category: string;
      categorySlug: string;
      price: number;
      inStock: boolean;
      rating: number;
      reviews: number;
    };
  }) => {
    const title = loaderData
      ? `${loaderData.name} Online | Aaradhya Rose Nursery Pune`
      : "Product | Aaradhya Rose Nursery";
    const desc =
      loaderData?.description ?? "Browse nursery products from Aaradhya Rose Nursery in Pune.";
    return {
      meta: [
        { title },
        { name: "description", content: desc.slice(0, 155) },
        { property: "og:title", content: title },
        { property: "og:description", content: desc.slice(0, 155) },
        { property: "og:type", content: "product" },
        {
          property: "og:url",
          content: absolutePublicUrl(`/product/${loaderData?.slug ?? ""}`),
        },
        ...(loaderData?.image
          ? [{ property: "og:image", content: absolutePublicUrl(loaderData.image) }]
          : []),
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: desc.slice(0, 155) },
        ...(loaderData?.image
          ? [{ name: "twitter:image", content: absolutePublicUrl(loaderData.image) }]
          : []),
      ],
      links: [
        {
          rel: "canonical",
          href: absolutePublicUrl(`/product/${loaderData?.slug ?? ""}`),
        },
      ],
      scripts: loaderData
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Product",
                name: loaderData.name,
                description: loaderData.description,
                image: [absolutePublicUrl(loaderData.image)],
                url: absolutePublicUrl(`/product/${loaderData.slug}`),
                sku: loaderData.id,
                category: loaderData.category,
                brand: {
                  "@type": "Brand",
                  name: "Aaradhya Rose Nursery",
                },
                ...(loaderData.reviews > 0
                  ? {
                      aggregateRating: {
                        "@type": "AggregateRating",
                        ratingValue: loaderData.rating,
                        reviewCount: loaderData.reviews,
                      },
                    }
                  : {}),
                offers: {
                  "@type": "Offer",
                  url: absolutePublicUrl(`/product/${loaderData.slug}`),
                  priceCurrency: "INR",
                  price: loaderData.price,
                  availability: loaderData.inStock
                    ? "https://schema.org/InStock"
                    : "https://schema.org/OutOfStock",
                  itemCondition: "https://schema.org/NewCondition",
                  seller: { "@id": absolutePublicUrl("/#business") },
                },
              }),
            },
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
                    name: loaderData.category,
                    item: absolutePublicUrl(`/category/${loaderData.categorySlug}`),
                  },
                  { "@type": "ListItem", position: 3, name: loaderData.name },
                ],
              }),
            },
          ]
        : [],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { catalog } = Route.useLoaderData();
  replaceCatalogData(catalog.products, catalog.categories);
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const product = getProduct(slug);
  const { addToCart, toggleWishlist, inWishlist, priceOf, markViewed, recent } = useStore();
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState(product?.potSize ?? "6 inch");
  const [pot, setPot] = useState(product?.potType ?? "Nursery Pot");
  const [active, setActive] = useState(0);
  const [pin, setPin] = useState("");
  const [pinMsg, setPinMsg] = useState("");

  useEffect(() => {
    if (product) {
      markViewed(product.slug);
      setSize(product.potSize);
      setPot(product.potType);
      setActive(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (!product) return null;
  const gallery = product.gallery;
  const activeGalleryLabel = product.galleryLabels?.[active];
  const activeName =
    product.galleryTitles?.[active] ??
    (activeGalleryLabel ? `Classic ${activeGalleryLabel} Pot - ${product.potSize}` : product.name);
  const activeDescription = product.galleryDescriptions?.[active] ?? product.description;
  const isPotVariant = product.categorySlug === "pots-planters";
  const price = priceOf(product);
  const isPlant = ["indoor-plants", "outdoor-plants", "flowering-plants"].includes(
    product.categorySlug,
  );
  const similar = products
    .filter((p) => p.categorySlug === product.categorySlug && p.slug !== product.slug)
    .slice(0, 8);
  const fbt = products.filter((p) => p.groups.includes("essentials")).slice(0, 3);
  const recentItems = recent
    .map((s) => getProduct(s))
    .filter(Boolean)
    .slice(0, 8) as typeof products;
  const addProduct = () =>
    addToCart(
      product.slug,
      qty,
      size,
      activeGalleryLabel && !isPotVariant ? `${activeGalleryLabel} · ${pot}` : pot,
    );
  const buyProduct = () => {
    addProduct();
    void navigate({ to: "/checkout" });
  };

  return (
    <div className="pb-24 lg:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Breadcrumbs
          trail={[
            { label: "Shop", to: "/category/all" },
            { label: product.category, to: `/category/${product.categorySlug}` },
            { label: product.name },
          ]}
        />
        <div className="mt-6 grid gap-10 lg:grid-cols-2">
          <div className="min-w-0">
            <div className="overflow-hidden rounded-3xl border border-border bg-card">
              <img
                src={gallery[active]}
                alt={activeName}
                width={800}
                height={800}
                className="aspect-square w-full object-cover transition-transform duration-500 hover:scale-110"
              />
            </div>
            <div className="mt-4 flex gap-3">
              {gallery.map((g, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setActive(i);
                    const label = product.galleryLabels?.[i];
                    if (label && isPotVariant) setPot(`${label} Plastic Pot`);
                  }}
                  aria-label={
                    product.galleryLabels?.[i]
                      ? `Select ${product.galleryLabels[i]} pot`
                      : `View image ${i + 1}`
                  }
                  aria-pressed={i === active}
                  className={`overflow-hidden rounded-xl border ${i === active ? "border-primary ring-2 ring-primary/20" : "border-border"}`}
                >
                  <img src={g} alt="" loading="lazy" className="h-20 w-20 object-cover" />
                  {product.galleryLabels?.[i] ? (
                    <span className="block px-1 py-1 text-xs font-medium">
                      {product.galleryLabels[i]}
                    </span>
                  ) : null}
                </button>
              ))}
            </div>
          </div>

          <div className="min-w-0">
            <h1 className="font-display text-3xl text-leaf-deep">{activeName}</h1>
            {activeGalleryLabel ? (
              <p className="mt-2 text-sm text-muted-foreground">
                {isPotVariant ? "Selected colour" : "Selected variant"}:{" "}
                <span className="font-semibold text-foreground">{activeGalleryLabel}</span>
              </p>
            ) : null}
            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              {product.reviews > 0 ? (
                <>
                  <Stars rating={product.rating} />
                  <span>
                    {product.rating} · {product.reviews} reviews
                  </span>
                </>
              ) : (
                <span>No reviews yet</span>
              )}
              <span>SKU: {product.id}</span>
            </div>
            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-3xl font-semibold text-primary">{inr(price)}</span>
              {product.mrp > price ? (
                <>
                  <span className="text-sm text-muted-foreground line-through">
                    {inr(product.mrp)}
                  </span>
                  <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-leaf-deep">
                    {Math.round(((product.mrp - product.price) / product.mrp) * 100)}% off
                  </span>
                </>
              ) : null}
            </div>
            {product.wholesale ? (
              <p className="mt-2 text-sm text-muted-foreground">
                Wholesale price guide {inr(product.wholesalePrice)} · confirm through WhatsApp
                enquiry (MOQ {product.moq})
              </p>
            ) : null}
            <p
              className={`mt-2 text-sm font-medium ${product.inStock ? "text-primary" : "text-destructive"}`}
            >
              {product.inStock ? "In stock — ships in 24 hours" : "Currently out of stock"}
            </p>

            <div className="mt-6 grid gap-4">
              {isPlant ? (
                <fieldset>
                  <legend className="text-sm font-medium">Pot size</legend>
                  <div className="mt-2 flex gap-2">
                    {["5 inch", "6 inch"].map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setSize(option)}
                        aria-pressed={size === option}
                        className={`min-w-24 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors ${
                          size === option
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card hover:border-primary"
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </fieldset>
              ) : null}
              <label className="text-sm">
                Pot option
                <select
                  value={pot}
                  onChange={(e) => setPot(e.target.value)}
                  className="mt-1 h-11 w-full rounded-xl border border-border bg-card px-3 text-sm"
                >
                  {[
                    product.potType,
                    "Nursery Pot",
                    "Terracotta Pot",
                    "Ceramic Planter",
                    "Self Watering Planter",
                  ]
                    .filter((value, index, values) => values.indexOf(value) === index)
                    .map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                </select>
              </label>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-full border border-border">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={qty === 1}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="h-11 w-11 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  -
                </button>
                <span className="w-8 text-center">{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={qty === 99}
                  onClick={() => setQty((q) => Math.min(99, q + 1))}
                  className="h-11 w-11 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                disabled={!product.inStock}
                onClick={addProduct}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-leaf-deep disabled:opacity-50"
              >
                <ShoppingCart size={16} /> Add to Cart
              </button>
              <button
                type="button"
                disabled={!product.inStock}
                onClick={buyProduct}
                className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground disabled:opacity-50"
              >
                Buy Now
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.slug)}
                aria-label={inWishlist(product.slug) ? "Remove from wishlist" : "Add to wishlist"}
                aria-pressed={inWishlist(product.slug)}
                className="grid h-11 w-11 place-items-center rounded-full border border-border hover:bg-secondary"
              >
                <Heart
                  size={17}
                  className={inWishlist(product.slug) ? "fill-destructive text-destructive" : ""}
                />
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(window.location.href);
                    toast.success("Product link copied to clipboard");
                  } catch {
                    toast.error("Unable to copy the product link on this device.");
                  }
                }}
                aria-label="Share product"
                className="grid h-11 w-11 place-items-center rounded-full border border-border hover:bg-secondary"
              >
                <Share2 size={17} />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setPinMsg(
                  /^\d{6}$/.test(pin)
                    ? `Delivery available to ${pin} — estimated in 3 to 5 days.`
                    : "Please enter a valid 6-digit PIN code.",
                );
              }}
              className="mt-6 rounded-2xl border border-border bg-card p-4"
            >
              <label htmlFor="pin" className="text-sm font-medium">
                Check delivery availability
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="pin"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Enter PIN code"
                  maxLength={6}
                  inputMode="numeric"
                  autoComplete="postal-code"
                  className="h-11 min-w-0 flex-1 rounded-xl border border-border bg-background px-3 text-sm"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground"
                >
                  Check
                </button>
              </div>
              {pinMsg ? <p className="mt-2 text-sm text-muted-foreground">{pinMsg}</p> : null}
            </form>

            <div className="mt-6 grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
              <p className="flex items-center gap-2">
                <Truck size={16} className="text-primary" /> Free delivery above ₹999
              </p>
              <p className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-primary" /> Protected checkout
              </p>
            </div>

            <Accordion type="single" collapsible className="mt-8" defaultValue="desc">
              <AccordionItem value="desc">
                <AccordionTrigger>Product Description</AccordionTrigger>
                <AccordionContent>{activeDescription}</AccordionContent>
              </AccordionItem>
              <AccordionItem value="care">
                <AccordionTrigger>Plant Care Guide</AccordionTrigger>
                <AccordionContent>
                  <ul className="list-disc space-y-1 pl-5">
                    {product.care.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="spec">
                <AccordionTrigger>Specifications</AccordionTrigger>
                <AccordionContent>
                  <ul className="grid gap-1 sm:grid-cols-2">
                    <li>Botanical name: {product.botanical}</li>
                    <li>Plant height: {product.size}</li>
                    <li>Pot size: {size}</li>
                    <li>Sunlight: {product.sunlight}</li>
                    <li>Watering: {product.water}</li>
                    <li>Difficulty: {product.difficulty}</li>
                    <li>Pet safe: {product.petSafe ? "Yes" : "No"}</li>
                    <li>Suitable location: {product.placement}</li>
                  </ul>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="ship">
                <AccordionTrigger>Shipping Information</AccordionTrigger>
                <AccordionContent>
                  Delivery availability and timing depend on the product and destination postcode.
                  Enter your postcode above or contact the nursery before ordering.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="ret">
                <AccordionTrigger>Return Policy</AccordionTrigger>
                <AccordionContent>
                  If a product arrives damaged, contact the nursery promptly with your order details
                  and clear photos. The team will review the request under the published return and
                  refund policy.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="light-question">
                <AccordionTrigger>Where should I place this product?</AccordionTrigger>
                <AccordionContent>
                  This product is listed for {product.placement.toLowerCase()} placement and prefers
                  {` ${product.sunlight.toLowerCase()} light`}. Check the care guide and observe the
                  plant after moving it to a new location.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="bulk-question">
                <AccordionTrigger>Can I order this product in bulk?</AccordionTrigger>
                <AccordionContent>
                  {product.wholesale
                    ? "Yes. Send a wholesale enquiry with the required quantity and destination. Current availability and pricing will be confirmed in the quotation."
                    : "Contact the nursery with the required quantity and destination to check whether bulk supply is available."}
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="rev">
                <AccordionTrigger>
                  Reviews{product.reviews > 0 ? ` (${product.reviews})` : ""}
                </AccordionTrigger>
                <AccordionContent>
                  <p className="text-sm text-muted-foreground">No customer reviews yet.</p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>

      <ProductCarousel
        title="Frequently Bought Together"
        subtitle="Complete your order with these essentials"
        items={fbt}
      />
      <ProductCarousel
        title="Similar Products"
        subtitle="More from this category"
        items={similar}
        viewAllTo={`/category/${product.categorySlug}`}
      />
      {recentItems.length > 1 ? (
        <ProductCarousel title="Recently Viewed" items={recentItems} />
      ) : null}

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(20,61,38,0.12)] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-2">
          <div className="mr-auto min-w-0">
            <p className="text-[11px] text-muted-foreground">Total</p>
            <p className="font-semibold leading-tight text-primary">{inr(price * qty)}</p>
          </div>
          <button
            type="button"
            disabled={!product.inStock}
            onClick={addProduct}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-primary px-3 text-sm font-semibold text-primary disabled:opacity-50 sm:h-11 sm:px-4"
          >
            <ShoppingCart size={16} /> Add
          </button>
          <button
            type="button"
            disabled={!product.inStock}
            onClick={buyProduct}
            className="h-10 rounded-full bg-accent px-4 text-sm font-semibold text-accent-foreground disabled:opacity-50 sm:h-11 sm:px-5"
          >
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
}
