import { createFileRoute } from "@tanstack/react-router";
import { getPublicAppUrl } from "@/server/runtime-config";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: async () =>
        new Response(
          `User-agent: *
Allow: /
Disallow: /account
Disallow: /admin
Disallow: /checkout
Disallow: /wholesale/dashboard
Disallow: /wholesale/quotation

Sitemap: ${getPublicAppUrl()}/sitemap.xml
`,
          {
            headers: {
              "content-type": "text/plain; charset=utf-8",
              "cache-control": "public, max-age=3600, s-maxage=86400",
            },
          },
        ),
    },
  },
});
