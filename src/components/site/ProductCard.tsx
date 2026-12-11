import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Eye, Heart, Minus, Plus, ShoppingCart } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Stars } from "./Stars";
import { inr, useStore } from "@/lib/store";
import type { Product } from "@/data/catalog";
import { cn } from "@/lib/utils";

export function ProductCard({
  product,
  view = "grid",
}: {
  product: Product;
  view?: "grid" | "list";
}) {
  const { addToCart, toggleWishlist, inWishlist, priceOf } = useStore();
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState(product.potSize);
  const [quick, setQuick] = useState(false);
  const [added, setAdded] = useState(false);
  const [hoverImageReady, setHoverImageReady] = useState(false);
  const confirmationTimer = useRef<number | undefined>(undefined);
  const price = priceOf(product);
  const discount = product.mrp > 0 ? Math.round(((product.mrp - price) / product.mrp) * 100) : 0;
  const wished = inWishlist(product.slug);
  const isPlant = ["indoor-plants", "outdoor-plants", "flowering-plants"].includes(
    product.categorySlug,
  );

  useEffect(() => () => window.clearTimeout(confirmationTimer.current), []);

  const addWithConfirmation = () => {
    addToCart(product.slug, qty, size, product.potType);
    setAdded(true);
    window.clearTimeout(confirmationTimer.current);
    confirmationTimer.current = window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <>
      <article
        onMouseEnter={() => setHoverImageReady(true)}
        onFocusCapture={() => setHoverImageReady(true)}
        className={cn(
          "group h-full overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift",
          view === "list"
            ? "flex flex-col sm:grid sm:grid-cols-[240px_minmax(0,1fr)]"
            : "flex flex-col",
        )}
      >
        <div
          className={cn(
            "relative overflow-hidden bg-secondary/40",
            view === "list" && "sm:min-h-[290px]",
          )}
        >
          <Link
            to="/product/$slug"
            params={{ slug: product.slug }}
            aria-label={product.name}
            className={cn(view === "list" && "sm:block sm:h-full")}
          >
            <img
              src={product.image}
              alt={`${product.name} — ${product.category}`}
              loading="lazy"
              width={800}
              height={800}
              className={cn(
                "w-full object-cover transition-all duration-700 group-hover:scale-[1.03]",
                product.hoverImage !== product.image && "group-hover:opacity-0",
                view === "list" ? "aspect-square sm:h-full sm:aspect-auto" : "aspect-square",
              )}
            />
            {hoverImageReady && product.hoverImage !== product.image ? (
              <img
                src={product.hoverImage}
                alt=""
                aria-hidden="true"
                loading="lazy"
                width={800}
                height={800}
                className={cn(
                  "absolute inset-0 h-full w-full scale-105 object-cover opacity-0 transition-all duration-700 group-hover:scale-100 group-hover:opacity-100",
                  view === "grid" && "aspect-square",
                )}
              />
            ) : null}
          </Link>

          <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
            {discount > 0 ? (
              <span className="rounded-full bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground">
                {discount}% OFF
              </span>
            ) : null}
            {product.groups.includes("new") ? (
              <span className="rounded-full bg-foreground/85 px-2.5 py-1 text-[11px] font-semibold text-background">
                New
              </span>
            ) : null}
            {product.offerName ? (
              <span className="max-w-40 rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-accent-foreground">
                {product.offerName}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => toggleWishlist(product.slug)}
            aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={wished}
            className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full bg-card/90 text-foreground shadow-soft transition-all hover:scale-110 hover:bg-card active:scale-90 sm:right-3 sm:top-3"
          >
            <Heart
              size={16}
              className={cn(
                "transition-transform",
                wished && "scale-110 fill-destructive text-destructive",
              )}
            />
          </button>

          <button
            type="button"
            onClick={() => setQuick(true)}
            className="pointer-events-none absolute inset-x-3 bottom-3 flex translate-y-2 items-center justify-center gap-2 rounded-full bg-card/95 py-2 text-sm font-medium text-foreground opacity-0 shadow-soft transition-all duration-300 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 focus-visible:pointer-events-auto focus-visible:translate-y-0 focus-visible:opacity-100 [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100"
          >
            <Eye size={15} /> Quick View
          </button>

          {!product.inStock ? (
            <div className="absolute inset-0 grid place-items-center bg-background/70">
              <span className="rounded-full bg-foreground px-4 py-1.5 text-xs font-semibold text-background">
                Out of Stock
              </span>
            </div>
          ) : null}
        </div>

        <div className={cn("flex flex-1 flex-col gap-2 p-3 sm:p-4", view === "list" && "sm:p-6")}>
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
            {product.category}
          </p>
          <Link
            to="/product/$slug"
            params={{ slug: product.slug }}
            className="line-clamp-2 text-sm font-semibold text-foreground hover:text-primary"
          >
            {product.name}
          </Link>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {product.reviews > 0 ? (
              <>
                <Stars rating={product.rating} size={13} />
                <span>({product.reviews})</span>
              </>
            ) : (
              <span>No reviews yet</span>
            )}
          </div>
          <div className="mt-auto flex flex-wrap items-baseline gap-2">
            <span className="text-xl font-semibold leading-none text-primary sm:text-2xl">
              {inr(price)}
            </span>
            {product.mrp > price ? (
              <>
                <span className="text-sm text-muted-foreground line-through">
                  {inr(product.mrp)}
                </span>
                <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-leaf-deep">
                  {discount}% off
                </span>
              </>
            ) : null}
          </div>

          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-[auto_minmax(0,1fr)]">
            <div className="flex items-center justify-between rounded-full border border-border">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={qty === 1}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="grid h-11 w-11 place-items-center text-muted-foreground hover:text-primary disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Minus size={14} />
              </button>
              <span className="w-6 text-center text-sm font-medium">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={qty === 99}
                onClick={() => setQty((q) => Math.min(99, q + 1))}
                className="grid h-11 w-11 place-items-center text-muted-foreground hover:text-primary disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Plus size={14} />
              </button>
            </div>
            <button
              type="button"
              disabled={!product.inStock}
              onClick={addWithConfirmation}
              aria-live="polite"
              className={cn(
                "inline-flex h-11 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-medium text-primary-foreground transition-all hover:bg-leaf-deep disabled:cursor-not-allowed disabled:opacity-50",
                added ? "cart-confirm bg-leaf-deep" : "bg-primary",
              )}
            >
              {added ? <Check size={15} /> : <ShoppingCart size={15} />}
              {added ? "Added" : "Add"}
            </button>
          </div>
        </div>
      </article>

      <Dialog open={quick} onOpenChange={setQuick}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">{product.name}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-6 sm:grid-cols-2">
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="aspect-square w-full rounded-xl object-cover"
            />
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {product.reviews > 0 ? (
                  <>
                    <Stars rating={product.rating} /> <span>({product.reviews} reviews)</span>
                  </>
                ) : (
                  <span>No reviews yet</span>
                )}
              </div>
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="text-2xl font-semibold text-primary">{inr(price)}</span>
                {product.mrp > price ? (
                  <>
                    <span className="text-sm text-muted-foreground line-through">
                      {inr(product.mrp)}
                    </span>
                    <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-leaf-deep">
                      {discount}% off
                    </span>
                  </>
                ) : null}
              </div>
              <p className="text-sm text-muted-foreground">{product.description}</p>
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
                        className={cn(
                          "rounded-lg border px-4 py-2 text-sm font-medium",
                          size === option
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border hover:border-primary",
                        )}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </fieldset>
              ) : null}
              <ul className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                <li>Sunlight: {product.sunlight}</li>
                <li>Water: {product.water}</li>
                <li>Pot: {product.potSize}</li>
                <li>Care: {product.difficulty}</li>
              </ul>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={() => {
                    addWithConfirmation();
                    setQuick(false);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-leaf-deep disabled:opacity-50"
                >
                  <ShoppingCart size={16} /> Add to Cart
                </button>
                <Link
                  to="/product/$slug"
                  params={{ slug: product.slug }}
                  onClick={() => setQuick(false)}
                  className="inline-flex items-center rounded-full border border-border px-5 py-2.5 text-sm font-medium hover:bg-secondary"
                >
                  Full Details
                </Link>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
