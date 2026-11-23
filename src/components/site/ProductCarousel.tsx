import { ProductCard } from "./ProductCard";
import { SectionHeading } from "./SectionHeading";
import type { Product } from "@/data/catalog";

export function ProductCarousel({
  title,
  subtitle,
  viewAllTo,
  items,
}: {
  title: string;
  subtitle?: string | undefined;
  viewAllTo?: string | undefined;
  items: Product[];
}) {
  if (items.length === 0) return null;

  return (
    <section data-reveal className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionHeading title={title} subtitle={subtitle} viewAllTo={viewAllTo} />
      <div>
        <div className="grid grid-cols-2 gap-3 pb-2 sm:no-scrollbar sm:flex sm:snap-x sm:snap-mandatory sm:gap-4 sm:overflow-x-auto">
          {items.map((p, index) => (
            <div
              key={p.id}
              data-reveal="scale"
              data-reveal-delay={String((index % 4) + 1)}
              className="min-w-0 sm:w-[46%] sm:shrink-0 sm:snap-start lg:w-[calc(25%-0.75rem)]"
            >
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
