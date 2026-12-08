import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import {
  Building2,
  Compass,
  Home as HomeIcon,
  Moon,
  PackageCheck,
  PawPrint,
  ShieldCheck,
  Sprout,
  Sun,
  Truck,
  Wind,
} from "lucide-react";
import { HeroSlider } from "@/components/site/HeroSlider";
import { CategoryStrip } from "@/components/site/CategoryStrip";
import { ProductCarousel } from "@/components/site/ProductCarousel";
import nurseryAboutSection from "@/assets/nursery-about-section.webp";
import { SectionHeading } from "@/components/site/SectionHeading";
import { AppLink } from "@/components/site/AppLink";
import { absolutePublicUrl } from "@/lib/seo";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import {
  blogs,
  byCategory,
  heroSlides,
  images,
  products,
  replaceCatalogData,
  requirementShortcuts,
  servicePromises,
} from "@/data/catalog";
import { getHomeCatalog } from "@/server/catalog-actions";

export const Route = createFileRoute("/")({
  loader: () => getHomeCatalog(),
  head: () => ({
    meta: [
      { title: "Buy Plants Online India | Aaradhya Rose Nursery, Pune" },
      {
        name: "description",
        content:
          "Shop indoor plants, outdoor plants, seeds and gardening essentials at Aaradhya Rose Nursery, Talegaon, Pune. Retail and wholesale plant supply across India.",
      },
      {
        property: "og:title",
        content: "Buy Plants Online India | Aaradhya Rose Nursery, Pune",
      },
      {
        property: "og:description",
        content:
          "Shop plants, seeds and gardening essentials from our retail and wholesale nursery in Talegaon, Pune.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: absolutePublicUrl("/") },
      { property: "og:image", content: absolutePublicUrl(heroSlides[0]!.image) },
      { name: "twitter:title", content: "Buy Plants Online India | Aaradhya Rose Nursery" },
      {
        name: "twitter:description",
        content: "Retail and wholesale plants, seeds and gardening essentials from Talegaon, Pune.",
      },
      { name: "twitter:image", content: absolutePublicUrl(heroSlides[0]!.image) },
    ],
    links: [
      { rel: "canonical", href: absolutePublicUrl("/") },
      {
        rel: "preload",
        as: "image",
        href: heroSlides[0]!.mobileImage,
        media: "(max-width: 768px)",
        fetchPriority: "high",
      },
      {
        rel: "preload",
        as: "image",
        href: heroSlides[0]!.image,
        media: "(min-width: 769px)",
        fetchPriority: "high",
      },
    ],
  }),
  component: Home,
});

function Home() {
  const catalog = Route.useLoaderData();
  replaceCatalogData(catalog.products, catalog.categories);
  const [reviewsApi, setReviewsApi] = useState<CarouselApi>();
  const [reviewsPaused, setReviewsPaused] = useState(false);
  const setReviewsCarouselApi = useCallback((api: CarouselApi) => setReviewsApi(api), []);
  const offerProducts = products.filter((product) => product.offerId);
  const primaryOffer = offerProducts[0];

  useEffect(() => {
    if (
      !reviewsApi ||
      reviewsPaused ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => reviewsApi.scrollNext(), 5000);
    return () => window.clearInterval(timer);
  }, [reviewsApi, reviewsPaused]);

  useEffect(() => {
    const root = document.documentElement;
    const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    root.classList.add("motion-ready");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );

    elements.forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      root.classList.remove("motion-ready");
    };
  }, []);

  return (
    <>
      <HeroSlider />

      <CategoryStrip />

      <ProductCarousel
        title="Indoor Plants"
        subtitle="Plants chosen for indoor spaces"
        viewAllTo="/category/indoor-plants"
        items={byCategory("indoor-plants").slice(0, 4)}
      />
      <ProductCarousel
        title="Outdoor Plants"
        subtitle="Sun-loving plants for balconies, terraces and gardens"
        viewAllTo="/category/outdoor-plants"
        items={byCategory("outdoor-plants").slice(0, 4)}
      />

      <section
        data-reveal
        className="mx-auto grid max-w-7xl gap-5 px-4 py-10 sm:px-6 md:grid-cols-2 lg:px-8"
      >
        {[
          {
            title: "Shop for Home & Garden",
            sub: "Retail Store",
            desc: "Buy individual plants, seeds and gardening products.",
            cta: "Shop Retail",
            to: "/category/all",
            icon: Sprout,
            img: images.pIndoor,
          },
          {
            title: "Buy in Bulk",
            sub: "Wholesale Store",
            desc: "Special pricing for nurseries, landscapers, dealers and businesses.",
            cta: "Explore Wholesale",
            to: "/wholesale",
            icon: Building2,
            img: images.heroWholesale,
          },
        ].map((c, index) => (
          <article
            key={c.title}
            data-reveal="scale"
            data-reveal-delay={String(index + 1)}
            className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-soft transition-shadow hover:shadow-lift"
          >
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-leaf-deep">
                <c.icon size={13} /> {c.sub}
              </span>
              <h2 className="mt-3 font-display text-xl text-leaf-deep sm:text-2xl">{c.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{c.desc}</p>
              <AppLink
                to={c.to}
                className="mt-4 inline-block rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-leaf-deep"
              >
                {c.cta}
              </AppLink>
            </div>
            <img
              src={c.img}
              alt={c.title}
              loading="lazy"
              className="h-28 w-28 shrink-0 rounded-2xl object-cover transition-transform duration-500 group-hover:scale-105 sm:h-36 sm:w-36"
            />
          </article>
        ))}
      </section>

      <section data-reveal="scale" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid overflow-hidden rounded-2xl bg-leaf-deep text-primary-foreground md:grid-cols-[1.05fr_0.95fr]">
          <img
            src={nurseryAboutSection}
            alt="Plants at Aaradhya Rose Nursery in Talegaon, Pune"
            loading="lazy"
            className="h-64 w-full object-cover md:h-full md:min-h-[360px]"
          />
          <div className="flex flex-col justify-center px-6 py-8 sm:px-10 sm:py-12">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Talegaon, Pune · Since 2009
            </p>
            <h2 className="mt-4 max-w-lg font-display text-3xl leading-tight sm:text-4xl">
              Good plants take a little care before they reach your home.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-primary-foreground/80">
              We are a Pune-based nursery supplying plants and gardening essentials across India.
              Plants are hardened for local conditions and checked before dispatch.
            </p>
            <AppLink
              to="/about"
              className="mt-6 w-fit border-b border-accent pb-1 text-sm font-medium text-accent transition-colors hover:text-primary-foreground"
            >
              A little more about us <span aria-hidden="true">→</span>
            </AppLink>
          </div>
        </div>
      </section>

      <section data-reveal className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Talegaon Dabhade, Pune
          </p>
          <h2 className="mt-3 font-display text-3xl text-leaf-deep">
            A plant nursery for home, wholesale and project requirements
          </h2>
          <p className="mt-4 max-w-4xl text-sm leading-7 text-muted-foreground">
            Aaradhya Rose Nursery supplies indoor plants, outdoor plants, flowering plants, seeds
            and gardening products from Talegaon, Pune. Retail customers can shop the online
            catalogue, while nurseries, landscapers, offices and other businesses can request a
            quotation for bulk requirements.
          </p>
          <div className="mt-7 grid gap-6 md:grid-cols-3">
            <div>
              <h3 className="font-semibold text-foreground">Where is the nursery located?</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                The nursery is at Survey No. 42, Green Belt Road, Talegaon, Pune, Maharashtra
                410507. Check the contact page for opening hours and directions.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Can I buy plants online?</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Yes. Browse current products, review care information and add available items to the
                cart. Delivery is confirmed for your destination during ordering.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Do you supply plants in bulk?</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Yes. Submit the required products, quantities and destination through the wholesale
                enquiry form to receive current availability and a quotation.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section data-reveal className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <SectionHeading
          title="From Our Nursery to Your Door"
          subtitle="A careful journey designed around healthy plants"
          align="center"
        />
        <ol className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <span
            aria-hidden="true"
            className="absolute left-[12.5%] right-[12.5%] top-8 hidden h-px bg-gradient-to-r from-transparent via-primary/35 to-transparent lg:block"
          />
          {[
            {
              icon: Sprout,
              title: "Nursery grown",
              text: "Plants are raised and acclimatised by our nursery team.",
            },
            {
              icon: ShieldCheck,
              title: "Health checked",
              text: "Each plant is inspected before it is cleared for dispatch.",
            },
            {
              icon: PackageCheck,
              title: "Packed with care",
              text: "Roots, soil and foliage are secured for the journey.",
            },
            {
              icon: Truck,
              title: "Delivered safely",
              text: "Your order travels in plant-friendly protective packaging.",
            },
          ].map((step, index) => (
            <li
              key={step.title}
              data-reveal="scale"
              data-reveal-delay={String(index + 1)}
              className="relative rounded-2xl border border-border bg-card p-5 text-center shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
            >
              <span className="relative z-10 mx-auto grid h-16 w-16 place-items-center rounded-full border-4 border-background bg-secondary text-primary shadow-soft">
                <step.icon size={26} strokeWidth={1.7} />
              </span>
              <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Step {index + 1}
              </p>
              <h3 className="mt-1 font-display text-xl text-leaf-deep">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section data-reveal className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <SectionHeading
          title="Shop by Plant Requirement"
          subtitle="Find plants that fit your space and routine"
          align="center"
        />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {requirementShortcuts.map((r, index) => (
            <AppLink
              key={r.slug}
              to={`/category/${r.slug}`}
              data-reveal
              data-reveal-delay={String((index % 4) + 1)}
              className="flex items-center gap-3 border-b border-border px-2 py-4 transition-colors hover:text-primary sm:px-4"
            >
              <RequirementIcon name={r.icon} />
              <span className="text-sm font-medium">{r.title}</span>
            </AppLink>
          ))}
        </div>
      </section>

      {primaryOffer ? (
        <section data-reveal="scale" className="relative my-10 overflow-hidden">
          <img
            src={images.bannerSeasonal}
            alt="Seasonal nursery collection"
            loading="lazy"
            className="h-72 w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/80 to-foreground/20" />
          <div className="absolute inset-0 mx-auto flex max-w-7xl flex-col justify-center px-6 lg:px-8">
            <h2 className="max-w-lg font-display text-3xl text-background sm:text-4xl">
              A Little Extra for Your Next Planting
            </h2>
            <p className="mt-3 max-w-md text-sm text-background/85">
              {primaryOffer.offerName || "Limited-time savings on selected nursery products."}
            </p>
            <AppLink
              to="/category/offers"
              className="mt-6 w-fit rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground"
            >
              View Offers
            </AppLink>
          </div>
        </section>
      ) : null}

      <section data-reveal className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <SectionHeading
          title="Corporate & Bulk Planting"
          subtitle="Green solutions for businesses and institutions"
          viewAllTo="/services"
        />
        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <img
            src={images.corporateImg}
            alt="Office plant selection from Aaradhya Rose Nursery"
            loading="lazy"
            className="h-72 w-full rounded-3xl object-cover"
          />
          <ul className="grid grid-cols-2 gap-3">
            {[
              "Office plant setup",
              "Landscaping projects",
              "Corporate gifting",
              "Hotel and resort plants",
              "Society garden development",
              "School garden projects",
            ].map((s) => (
              <li
                key={s}
                className="rounded-2xl border border-border bg-card p-4 text-sm shadow-soft"
              >
                {s}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section data-reveal className="bg-secondary/60 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            title="What You Can Expect"
            subtitle="How we prepare and support nursery orders"
            align="center"
          />
          <Carousel
            opts={{ loop: true }}
            setApi={setReviewsCarouselApi}
            onMouseEnter={() => setReviewsPaused(true)}
            onMouseLeave={() => setReviewsPaused(false)}
            onFocusCapture={() => setReviewsPaused(true)}
            onBlurCapture={() => setReviewsPaused(false)}
            className="px-1 pt-2 sm:px-10"
          >
            <CarouselContent>
              {servicePromises.map((promise) => (
                <CarouselItem key={promise.title} className="md:basis-1/2 lg:basis-1/3">
                  <article className="h-full rounded-2xl bg-card p-5 shadow-soft sm:p-6">
                    <div className="flex items-center gap-3">
                      <span className="grid h-11 w-11 place-items-center rounded-full bg-primary text-primary-foreground">
                        <ShieldCheck size={20} aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-sm font-semibold">{promise.title}</h3>
                      </div>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{promise.text}</p>
                  </article>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="left-0 top-1/2 h-9 w-9 -translate-y-1/2 border-border bg-card text-foreground hover:bg-secondary" />
            <CarouselNext className="right-0 top-1/2 h-9 w-9 -translate-y-1/2 border-border bg-card text-foreground hover:bg-secondary" />
          </Carousel>
        </div>
      </section>

      <section data-reveal className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <SectionHeading
          title="From the Garden Journal"
          subtitle="Care guides and growing tips"
          viewAllTo="/blogs"
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {blogs.map((b, index) => (
            <AppLink
              key={b.slug}
              to={`/blogs/${b.slug}`}
              data-reveal="scale"
              data-reveal-delay={String(index + 1)}
              className="group overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-all hover:-translate-y-1 hover:shadow-lift"
            >
              <img
                src={b.image}
                alt={b.title}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="p-4">
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  {b.category} · {b.read}
                </p>
                <h3 className="mt-1 text-sm font-semibold group-hover:text-primary">{b.title}</h3>
                <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{b.excerpt}</p>
              </div>
            </AppLink>
          ))}
        </div>
      </section>

      <section data-reveal className="bg-leaf-deep py-14 text-primary-foreground">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 sm:px-6 md:flex-row md:items-end md:justify-between lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              From the garden journal
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl">
              Small questions are part of growing.
            </h2>
            <p className="mt-3 text-sm leading-6 text-primary-foreground/80">
              Read our practical notes on choosing plants, caring for them and making the most of
              your space.
            </p>
          </div>
          <AppLink
            to="/blogs"
            className="w-fit border-b border-accent pb-1 text-sm font-medium text-accent transition-colors hover:text-primary-foreground"
          >
            Browse the garden journal <span aria-hidden="true">→</span>
          </AppLink>
        </div>
      </section>
    </>
  );
}

function RequirementIcon({ name }: { name: string }) {
  const iconClass = "shrink-0 text-primary";
  switch (name) {
    case "Wind":
      return <Wind size={19} className={iconClass} />;
    case "PawPrint":
      return <PawPrint size={19} className={iconClass} />;
    case "Compass":
      return <Compass size={19} className={iconClass} />;
    case "Building2":
      return <Building2 size={19} className={iconClass} />;
    case "Home":
      return <HomeIcon size={19} className={iconClass} />;
    case "Sun":
      return <Sun size={19} className={iconClass} />;
    case "Moon":
      return <Moon size={19} className={iconClass} />;
    default:
      return <Sprout size={19} className={iconClass} />;
  }
}
