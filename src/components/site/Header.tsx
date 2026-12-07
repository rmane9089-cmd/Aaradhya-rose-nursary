import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { ChevronDown, Heart, Menu, Search, ShoppingCart, User, X } from "lucide-react";
import { AppLink } from "./AppLink";
import logoHorizontal from "@/assets/aaradhya-logo-horizontal.webp";
import { brand, categoryPages, megaMenus } from "@/data/catalog";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { ProductSearchItem } from "@/server/catalog-actions";

const navLinks = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/category/all" },
  { label: "Plants", to: "/category/plants", menu: "plants" as const },
  { label: "Seeds", to: "/category/seeds", menu: "seeds" as const },
  { label: "Gardening", to: "/category/plant-care", menu: "gardening" as const },
  { label: "Offers", to: "/category/offers" },
  { label: "Plant Gifts", to: "/gifts" },
  { label: "About Us", to: "/about" },
  { label: "Blogs", to: "/blogs" },
  { label: "Contact Us", to: "/contact" },
];

export function Header({ searchProducts }: { searchProducts: ProductSearchItem[] }) {
  const { cartCount, wishlist } = useStore();
  const [query, setQuery] = useState("");
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accordion, setAccordion] = useState<string | null>(null);
  const navigate = useNavigate();
  const pathname = useRouterState({
    select: (s: { location: { pathname: string } }) => s.location.pathname,
  });
  const boxRef = useRef<HTMLDivElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const mobilePanelRef = useRef<HTMLDivElement>(null);
  const mobileCloseRef = useRef<HTMLButtonElement>(null);
  const previousPathnameRef = useRef(pathname);

  useEffect(() => {
    if (previousPathnameRef.current === pathname) return;
    previousPathnameRef.current = pathname;
    setMobileOpen(false);
    setOpenMenu(null);
    setQuery("");
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    const trigger = menuTriggerRef.current;
    document.body.style.overflow = "hidden";
    mobileCloseRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        return;
      }
      if (event.key !== "Tab" || !mobilePanelRef.current) return;
      const focusable = Array.from(
        mobilePanelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (!focusable.length) return;
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      window.setTimeout(() => trigger?.focus(), 0);
    };
  }, [mobileOpen]);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return { items: [], cats: [] };
    return {
      items: searchProducts.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 5),
      cats: categoryPages.filter((c) => c.title.toLowerCase().includes(q)).slice(0, 3),
    };
  }, [query, searchProducts]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate({ to: "/search", search: { q: query.trim() } });
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-cream/95 backdrop-blur">
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-6 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-6 lg:px-8">
        <Link to="/" className="flex min-w-0 items-center">
          <img
            src={logoHorizontal}
            alt={`${brand.name} — ${brand.tagline}`}
            width={480}
            height={160}
            className="h-12 w-auto max-w-[190px] object-contain sm:h-14 sm:max-w-[240px]"
          />
        </Link>

        <div ref={boxRef} className="relative hidden lg:block">
          <form onSubmit={submitSearch} role="search">
            <label htmlFor="site-search" className="sr-only">
              Search plants, seeds and gardening products
            </label>
            <input
              id="site-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search plants, seeds, pots, tools…"
              className="h-11 w-full rounded-full border border-border bg-card pl-11 pr-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            <Search
              size={17}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
          </form>
          {suggestions.items.length + suggestions.cats.length > 0 ? (
            <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-border bg-card shadow-lift">
              {suggestions.cats.map((c) => (
                <AppLink
                  key={c.slug}
                  to={`/category/${c.slug}`}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-secondary"
                >
                  <Search size={14} className="text-muted-foreground" /> {c.title}
                  <span className="ml-auto text-xs text-muted-foreground">Category</span>
                </AppLink>
              ))}
              {suggestions.items.map((p) => (
                <Link
                  key={p.id}
                  to="/product/$slug"
                  params={{ slug: p.slug }}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-secondary"
                >
                  <img
                    src={p.image}
                    alt=""
                    className="h-9 w-9 rounded-lg object-cover"
                    loading="lazy"
                  />
                  <span className="min-w-0 truncate">{p.name}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{p.category}</span>
                </Link>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <AppLink
            to="/wholesale"
            className="hidden h-10 items-center justify-center rounded-full bg-leaf-deep px-4 text-sm font-semibold text-background transition-colors hover:bg-primary sm:inline-flex"
          >
            Wholesale Enquiry
          </AppLink>
          <Link
            to="/account"
            aria-label="Account"
            className="hidden h-10 w-10 place-items-center rounded-full hover:bg-secondary sm:grid"
          >
            <User size={19} />
          </Link>
          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative hidden h-10 w-10 place-items-center rounded-full hover:bg-secondary sm:grid"
          >
            <Heart size={19} />
            {wishlist.length > 0 ? (
              <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-semibold text-accent-foreground">
                {wishlist.length}
              </span>
            ) : null}
          </Link>
          <Link
            to="/cart"
            aria-label="Shopping cart"
            className="relative grid h-11 w-11 place-items-center rounded-full hover:bg-secondary"
          >
            <ShoppingCart size={19} />
            {cartCount > 0 ? (
              <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                {cartCount}
              </span>
            ) : null}
          </Link>
          <button
            ref={menuTriggerRef}
            type="button"
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen(true)}
            className="grid h-11 w-11 place-items-center rounded-full hover:bg-secondary lg:hidden"
          >
            <Menu size={20} />
          </button>
        </div>
      </div>

      <div className="relative px-4 pb-3 sm:px-6 lg:hidden">
        <form onSubmit={submitSearch} role="search" className="relative">
          <label htmlFor="site-search-mobile" className="sr-only">
            Search products
          </label>
          <input
            id="site-search-mobile"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search plants, seeds and pots"
            enterKeyHint="search"
            className="h-11 w-full rounded-full border border-border bg-card pl-11 pr-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          <Search
            size={17}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
        </form>
        {suggestions.items.length + suggestions.cats.length > 0 ? (
          <div className="absolute left-4 right-4 top-[calc(100%-0.5rem)] z-50 max-h-[55vh] overflow-y-auto rounded-2xl border border-border bg-card py-1 shadow-lift sm:left-6 sm:right-6">
            {suggestions.cats.map((category) => (
              <AppLink
                key={category.slug}
                to={`/category/${category.slug}`}
                className="flex min-h-11 items-center gap-2 px-4 py-2.5 text-sm hover:bg-secondary"
              >
                <Search size={14} className="text-muted-foreground" /> {category.title}
                <span className="ml-auto text-xs text-muted-foreground">Category</span>
              </AppLink>
            ))}
            {suggestions.items.map((product) => (
              <Link
                key={product.id}
                to="/product/$slug"
                params={{ slug: product.slug }}
                className="flex min-h-11 items-center gap-3 px-4 py-2.5 text-sm hover:bg-secondary"
              >
                <img
                  src={product.image}
                  alt=""
                  className="h-9 w-9 rounded-lg object-cover"
                  loading="lazy"
                />
                <span className="min-w-0 truncate">{product.name}</span>
                <span className="ml-auto text-xs text-muted-foreground">{product.category}</span>
              </Link>
            ))}
          </div>
        ) : null}
      </div>

      <nav aria-label="Main" className="hidden border-t border-border bg-card lg:block">
        <ul className="mx-auto flex max-w-7xl items-center justify-center gap-1 px-4 sm:px-6 lg:px-8">
          {navLinks.map((l) => (
            <li
              key={l.label}
              className="relative"
              onMouseEnter={() => setOpenMenu(l.menu ?? null)}
              onMouseLeave={() => setOpenMenu(null)}
            >
              <AppLink
                to={l.to}
                className={cn(
                  "flex items-center gap-1 px-3 py-3 text-sm font-medium text-foreground transition-colors hover:text-primary",
                  pathname === l.to && "text-primary",
                )}
              >
                {l.label}
                {l.menu ? <ChevronDown size={14} aria-hidden="true" /> : null}
              </AppLink>
              {l.menu && openMenu === l.menu ? (
                <div className="absolute left-0 top-full z-50 w-[560px] rounded-2xl border border-border bg-card p-5 shadow-lift">
                  <p className="mb-3 font-display text-base text-leaf-deep">
                    {megaMenus[l.menu].label}
                  </p>
                  <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
                    {megaMenus[l.menu].items.map((item) => {
                      const [label, slug] = item.split("|");
                      return (
                        <li key={slug}>
                          <AppLink
                            to={`/category/${slug}`}
                            className="block rounded-lg px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
                          >
                            {label}
                          </AppLink>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </nav>

      {mobileOpen && typeof document !== "undefined"
        ? createPortal(
            <div className="fixed inset-0 z-[60] lg:hidden">
              <button
                type="button"
                aria-label="Close menu overlay"
                tabIndex={-1}
                className="absolute inset-0 bg-foreground/40"
                onClick={() => setMobileOpen(false)}
              />
              <div
                id="mobile-navigation"
                ref={mobilePanelRef}
                role="dialog"
                aria-modal="true"
                aria-label="Mobile navigation"
                className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col overflow-y-auto bg-card p-5"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="font-display text-lg text-leaf-deep">{brand.name}</span>
                  <button
                    ref={mobileCloseRef}
                    type="button"
                    aria-label="Close menu"
                    onClick={() => setMobileOpen(false)}
                    className="grid h-11 w-11 place-items-center rounded-full hover:bg-secondary"
                  >
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={submitSearch} role="search" className="relative mb-4">
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search products…"
                    aria-label="Search products"
                    className="h-11 w-full rounded-full border border-border bg-background pl-10 pr-4 text-sm outline-none focus:border-primary"
                  />
                  <Search
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />
                </form>

                {suggestions.items.length + suggestions.cats.length > 0 ? (
                  <div className="mb-4 overflow-hidden rounded-2xl border border-border bg-background">
                    {suggestions.cats.map((category) => (
                      <AppLink
                        key={category.slug}
                        to={`/category/${category.slug}`}
                        className="flex min-h-11 items-center gap-2 px-3 py-2 text-sm hover:bg-secondary"
                      >
                        <Search size={14} /> {category.title}
                      </AppLink>
                    ))}
                    {suggestions.items.map((product) => (
                      <Link
                        key={product.id}
                        to="/product/$slug"
                        params={{ slug: product.slug }}
                        className="flex min-h-11 items-center gap-2 px-3 py-2 text-sm hover:bg-secondary"
                      >
                        <img
                          src={product.image}
                          alt=""
                          className="h-8 w-8 rounded-lg object-cover"
                        />
                        <span className="min-w-0 truncate">{product.name}</span>
                      </Link>
                    ))}
                  </div>
                ) : null}

                <div className="mb-4 grid grid-cols-2 gap-2">
                  <AppLink
                    to="/category/all"
                    className="flex min-h-12 items-center justify-center rounded-full bg-primary px-3 py-2.5 text-center text-sm font-medium leading-tight text-primary-foreground"
                  >
                    Retail Shop
                  </AppLink>
                  <AppLink
                    to="/wholesale"
                    className="flex min-h-12 items-center justify-center rounded-full bg-leaf-deep px-3 py-2.5 text-center text-sm font-semibold leading-tight text-background"
                  >
                    Wholesale Enquiry
                  </AppLink>
                </div>

                <ul className="flex flex-col">
                  {navLinks.map((l) => (
                    <li key={l.label} className="border-b border-border/70">
                      {l.menu ? (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setAccordion(accordion === l.menu ? null : (l.menu ?? null))
                            }
                            className="flex w-full items-center justify-between py-3 text-sm font-medium"
                            aria-expanded={accordion === l.menu}
                          >
                            {l.label}
                            <ChevronDown
                              size={16}
                              className={cn(
                                "transition-transform",
                                accordion === l.menu && "rotate-180",
                              )}
                            />
                          </button>
                          {accordion === l.menu ? (
                            <ul className="pb-3">
                              {megaMenus[l.menu].items.map((item) => {
                                const [label, slug] = item.split("|");
                                return (
                                  <li key={slug}>
                                    <AppLink
                                      to={`/category/${slug}`}
                                      className="block py-2 pl-3 text-sm text-muted-foreground"
                                    >
                                      {label}
                                    </AppLink>
                                  </li>
                                );
                              })}
                            </ul>
                          ) : null}
                        </>
                      ) : (
                        <AppLink to={l.to} className="block py-3 text-sm font-medium">
                          {l.label}
                        </AppLink>
                      )}
                    </li>
                  ))}
                </ul>

                <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs">
                  <AppLink to="/account" className="rounded-xl bg-secondary py-3">
                    Account
                  </AppLink>
                  <AppLink to="/wishlist" className="rounded-xl bg-secondary py-3">
                    Wishlist ({wishlist.length})
                  </AppLink>
                  <AppLink to="/cart" className="rounded-xl bg-secondary py-3">
                    Cart ({cartCount})
                  </AppLink>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </header>
  );
}
