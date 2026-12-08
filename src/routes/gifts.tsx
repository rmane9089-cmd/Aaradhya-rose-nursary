import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, Gift, Minus, Plus, Search, ShoppingCart, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/site/PageHeader";
import { products, replaceCatalogData } from "@/data/catalog";
import { inr, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { getRetailCatalog } from "@/server/catalog-actions";
import { absolutePublicUrl } from "@/lib/seo";

export const Route = createFileRoute("/gifts")({
  loader: () => getRetailCatalog(),
  head: () => ({
    meta: [
      { title: "Plant Gifts Online Pune | Aaradhya Rose Nursery" },
      {
        name: "description",
        content: "Build a personalised plant gift by choosing plants and their quantities.",
      },
      { property: "og:title", content: "Build a Plant Gift | Aaradhya Rose Nursery" },
      {
        property: "og:description",
        content: "Choose the perfect plants and set any quantity for your gift.",
      },
      { property: "og:url", content: absolutePublicUrl("/gifts") },
    ],
    links: [{ rel: "canonical", href: absolutePublicUrl("/gifts") }],
  }),
  component: GiftBuilderPage,
});

const giftCategories = [
  { slug: "all", label: "All Plants" },
  { slug: "indoor-plants", label: "Indoor Plants" },
  { slug: "outdoor-plants", label: "Outdoor Plants" },
  { slug: "flowering-plants", label: "Flowering Plants" },
] as const;

type GiftCategory = (typeof giftCategories)[number]["slug"];

function GiftBuilderPage() {
  const catalog = Route.useLoaderData();
  replaceCatalogData(catalog.products, catalog.categories);
  const navigate = useNavigate();
  const { addGiftToCart } = useStore();
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<GiftCategory>("all");

  const giftPlants = useMemo(
    () =>
      products.filter(
        (product) =>
          product.inStock &&
          product.isClientProduct &&
          ["indoor-plants", "outdoor-plants", "flowering-plants"].includes(product.categorySlug),
      ),
    [],
  );

  const visiblePlants = useMemo(() => {
    const term = query.trim().toLowerCase();
    return giftPlants.filter(
      (product) =>
        (category === "all" || product.categorySlug === category) &&
        (!term ||
          product.name.toLowerCase().includes(term) ||
          product.category.toLowerCase().includes(term)),
    );
  }, [category, giftPlants, query]);

  const categoryCounts = useMemo(
    () =>
      new Map(
        giftCategories.map(({ slug }) => [
          slug,
          slug === "all"
            ? giftPlants.length
            : giftPlants.filter((product) => product.categorySlug === slug).length,
        ]),
      ),
    [giftPlants],
  );

  const selectionCounts = useMemo(() => {
    const counts = new Map<string, number>();
    selected.forEach((slug) => counts.set(slug, (counts.get(slug) ?? 0) + 1));
    return counts;
  }, [selected]);
  const selectedProducts = giftPlants
    .map((product) => ({ product, quantity: selectionCounts.get(product.slug) ?? 0 }))
    .filter((item) => item.quantity > 0);
  const total = selectedProducts.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const hasSelection = selected.length > 0;

  const addPlant = (slug: string) => {
    setSelected((current) => {
      const productQuantity = current.filter((item) => item === slug).length;
      if (productQuantity >= 99) return current;
      return [...current, slug];
    });
  };

  const removePlant = (slug: string) => {
    setSelected((current) => {
      const index = current.lastIndexOf(slug);
      if (index < 0) return current;
      return [...current.slice(0, index), ...current.slice(index + 1)];
    });
  };

  const removeAllOfPlant = (slug: string) => {
    setSelected((current) => current.filter((item) => item !== slug));
  };

  const addGift = () => {
    if (!hasSelection) return;
    addGiftToCart(selected);
    void navigate({ to: "/cart" });
  };

  return (
    <div>
      <PageHeader
        title="Build a Plant Gift"
        subtitle="Pick the plants they will love and choose any quantity."
        trail={[{ label: "Plant Gifts" }]}
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-10">
            <section aria-labelledby="choose-plants-heading">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                    1
                  </span>
                  <div>
                    <h2 id="choose-plants-heading" className="font-display text-2xl text-leaf-deep">
                      Choose plants and quantities
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {selected.length} {selected.length === 1 ? "plant" : "plants"} selected
                    </p>
                  </div>
                </div>
                <label className="relative block sm:w-72">
                  <span className="sr-only">Search gift plants</span>
                  <Search
                    size={16}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search plants"
                    className="h-11 w-full rounded-full border border-border bg-card pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </label>
              </div>

              <div
                className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
                aria-label="Filter gift plants by category"
              >
                {giftCategories.map((item) => (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => setCategory(item.slug)}
                    aria-pressed={category === item.slug}
                    className={cn(
                      "min-h-11 rounded-full border px-3 py-2 text-sm font-medium transition-colors sm:shrink-0 sm:px-4",
                      category === item.slug
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground hover:border-primary hover:text-primary",
                    )}
                  >
                    {item.label}
                    <span className="ml-1.5 text-xs opacity-70">
                      {categoryCounts.get(item.slug) ?? 0}
                    </span>
                  </button>
                ))}
              </div>

              {visiblePlants.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                  No gift plants match these filters.
                </div>
              ) : (
                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                  {visiblePlants.map((product) => {
                    const quantity = selectionCounts.get(product.slug) ?? 0;
                    const isSelected = quantity > 0;
                    const cannotAdd = quantity >= 99;
                    return (
                      <article
                        key={product.slug}
                        className={cn(
                          "group relative overflow-hidden rounded-2xl border bg-card transition",
                          isSelected
                            ? "border-primary ring-2 ring-primary/20"
                            : "border-border hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-soft",
                        )}
                      >
                        <button
                          type="button"
                          disabled={!isSelected && cannotAdd}
                          onClick={() =>
                            isSelected ? removeAllOfPlant(product.slug) : addPlant(product.slug)
                          }
                          aria-label={
                            isSelected
                              ? `Deselect ${product.name}`
                              : `Select ${product.name}, quantity 1`
                          }
                          className="relative block aspect-square w-full overflow-hidden bg-secondary text-left disabled:cursor-default"
                        >
                          <img
                            src={product.image}
                            alt={product.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <span
                            className={cn(
                              "absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full border-2 shadow-sm transition",
                              isSelected
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-white bg-white/90 text-transparent",
                            )}
                          >
                            <Check size={16} />
                          </span>
                        </button>
                        <div className="p-3">
                          <p className="line-clamp-2 min-h-10 text-sm font-semibold leading-5">
                            {product.name}
                          </p>
                          <p className="mt-1 text-sm font-semibold text-primary">
                            {inr(product.price)}
                          </p>
                          <div className="mt-3 flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
                            <span className="text-xs text-muted-foreground">Quantity</span>
                            <div className="flex w-full items-center justify-between rounded-full border border-border bg-background sm:w-auto">
                              <button
                                type="button"
                                aria-label={`Decrease ${product.name} quantity`}
                                disabled={quantity === 0}
                                onClick={() => removePlant(product.slug)}
                                className="grid h-11 w-11 place-items-center rounded-l-full text-muted-foreground transition hover:text-primary disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                <Minus size={13} />
                              </button>
                              <span
                                className="min-w-5 flex-1 text-center text-sm font-semibold sm:w-7 sm:flex-none"
                                aria-label={`${quantity} selected`}
                              >
                                {quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={`Increase ${product.name} quantity`}
                                disabled={cannotAdd}
                                onClick={() => addPlant(product.slug)}
                                className="grid h-11 w-11 place-items-center rounded-r-full text-muted-foreground transition hover:text-primary disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                <Plus size={13} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          <aside className="h-fit rounded-3xl border border-border bg-card p-5 shadow-soft lg:sticky lg:top-40">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-accent/20 text-leaf-deep">
                <Gift size={21} />
              </span>
              <div>
                <p className="font-display text-lg text-leaf-deep">Your plant gift</p>
                <p className="text-xs text-muted-foreground">
                  {selected.length} {selected.length === 1 ? "plant" : "plants"} selected
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              {selectedProducts.length === 0 ? (
                <div className="rounded-2xl bg-secondary/70 p-5 text-center text-sm text-muted-foreground">
                  Your selected plants will appear here.
                </div>
              ) : (
                selectedProducts.map(({ product, quantity }) => (
                  <div key={product.slug} className="flex items-center gap-3">
                    <img src={product.image} alt="" className="h-12 w-12 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium">{product.name}</p>
                      <p className="text-xs text-primary">
                        {quantity} × {inr(product.price)} = {inr(product.price * quantity)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeAllOfPlant(product.slug)}
                      className="text-xs text-muted-foreground hover:text-destructive"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
              <span className="text-sm text-muted-foreground">Gift total</span>
              <span className="font-display text-xl text-leaf-deep">{inr(total)}</span>
            </div>
            <button
              type="button"
              disabled={!hasSelection}
              onClick={addGift}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-leaf-deep disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ShoppingCart size={17} />
              {hasSelection ? "Add gift to cart" : "Select at least one plant"}
            </button>
            <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
              <Sparkles size={14} className="mt-0.5 shrink-0 text-accent" />
              Each selected plant will be marked as a gift item in your cart.
            </p>
          </aside>
        </div>
      </section>
    </div>
  );
}
