import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Toaster } from "@/components/ui/sonner";
import { StoreProvider } from "@/lib/store";
import { AnnouncementBar } from "@/components/site/AnnouncementBar";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { FloatingActions } from "@/components/site/FloatingActions";
import { Chatbot } from "@/components/site/Chatbot";
import { getCatalogSearchIndex } from "@/server/catalog-actions";
import { brand, contact } from "@/data/catalog";
import { absolutePublicUrl } from "@/lib/seo";
import logoHorizontal from "@/assets/aaradhya-logo-horizontal.webp";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  const normalizedError = error instanceof Error ? error : new Error(String(error));
  console.error(normalizedError);
  const router = useRouter();
  useEffect(() => {
    const reportedError = error instanceof Error ? error : new Error(String(error));
    reportLovableError(reportedError, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: () => getCatalogSearchIndex(),
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Aaradhya Rose Nursery | Plants, Seeds & Gardening" },
      {
        name: "description",
        content:
          "Shop plants, seeds and gardening essentials from Aaradhya Rose Nursery in Talegaon, Pune. Retail and wholesale enquiries are welcome.",
      },
      { name: "author", content: brand.name },
      { property: "og:site_name", content: brand.name },
      { property: "og:title", content: brand.name },
      {
        property: "og:description",
        content: "Retail and wholesale plant nursery in Talegaon, Pune.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: absolutePublicUrl(logoHorizontal) },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: absolutePublicUrl(logoHorizontal) },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Lora:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap",
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": ["Organization", "LocalBusiness"],
              "@id": absolutePublicUrl("/#business"),
              name: brand.name,
              description:
                "Retail and wholesale plant nursery serving home gardeners, businesses and landscaping buyers from Talegaon, Pune.",
              url: absolutePublicUrl("/"),
              logo: absolutePublicUrl(logoHorizontal),
              image: absolutePublicUrl(logoHorizontal),
              foundingDate: "2009",
              email: contact.email,
              telephone: contact.phone,
              openingHoursSpecification: [
                {
                  "@type": "OpeningHoursSpecification",
                  dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
                  opens: "09:00",
                  closes: "17:30",
                },
                {
                  "@type": "OpeningHoursSpecification",
                  dayOfWeek: "Sunday",
                  opens: "09:00",
                  closes: "13:00",
                },
              ],
              address: {
                "@type": "PostalAddress",
                streetAddress: "Survey No. 42, Green Belt Road",
                addressLocality: "Talegaon Dabhade",
                addressRegion: "Maharashtra",
                postalCode: "410507",
                addressCountry: "IN",
              },
              areaServed: ["Talegaon Dabhade", "Pune", "Maharashtra", "India"],
              contactPoint: {
                "@type": "ContactPoint",
                telephone: contact.phone,
                contactType: "customer service",
                areaServed: "IN",
                availableLanguage: ["English", "Hindi", "Marathi"],
              },
              sameAs: [contact.instagramHref, contact.facebookHref],
            },
            {
              "@type": "WebSite",
              "@id": absolutePublicUrl("/#website"),
              url: absolutePublicUrl("/"),
              name: brand.name,
              publisher: { "@id": absolutePublicUrl("/#business") },
              inLanguage: "en-IN",
            },
          ],
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const searchProducts = Route.useLoaderData();

  useEffect(() => {
    if (import.meta.env.MODE !== "static") return;

    const navigateToPrerenderedPage = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;

      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.target || anchor.hasAttribute("download")) return;

      const destination = new URL(anchor.href, window.location.href);
      if (destination.origin !== window.location.origin) return;

      event.preventDefault();
      event.stopPropagation();
      window.location.assign(destination.href);
    };

    document.addEventListener("click", navigateToPrerenderedPage, true);
    return () => document.removeEventListener("click", navigateToPrerenderedPage, true);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <StoreProvider>
        <div className="flex min-h-screen flex-col pb-12 md:pb-0">
          <AnnouncementBar />
          <Header searchProducts={searchProducts} />
          {import.meta.env.MODE === "static" ? (
            <div className="border-b border-accent/30 bg-accent/15 px-4 py-2 text-center text-xs font-medium text-foreground sm:text-sm">
              Catalogue preview is live. Online accounts and checkout are coming soon; please call
              or WhatsApp us to order.
            </div>
          ) : null}
          <main className="flex-1">
            {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
            <Outlet />
          </main>
          <Footer />
          <FloatingActions />
          <Chatbot />
          <Toaster />
        </div>
      </StoreProvider>
    </QueryClientProvider>
  );
}
