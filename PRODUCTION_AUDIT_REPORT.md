# Production Readiness Audit

Audit date: 23 November 2026 (Asia/Calcutta)  
Decision: **NOT READY**

## Executive summary

The public storefront renders successfully, the production Vercel build completes, all 30 sampled public routes return the expected status, protected routes redirect correctly, and the final TypeScript, ESLint, and Prettier checks pass. Several high-impact security and functional defects were fixed during this audit.

The local MySQL schema upgrade is complete: both required schemas report ready, 22 tables are present, all 77 products were preserved, and zero legacy documents await import. Production deployment is still blocked by hosting configuration: `npm run validate:production` correctly rejects the local database URL, disabled database TLS, localhost public URL, missing authenticated password-reset webhook, and the temporary database-administrator credential.

The former serverless filesystem blocker is fixed in code: B2B documents are validated and stored in MySQL, legacy files have an authenticated import command, and quotation PDFs are generated in memory. A 700 KB per-document ceiling keeps the required four-file registration within Vercel's request limit.

No deployment was performed.

## Stack and architecture

- React 19, TypeScript, Vite 8, Tailwind CSS 4
- TanStack Router, TanStack Start server functions, TanStack Query
- Nitro with the Vercel preset and Node.js 24 runtime
- MySQL through `mysql2/promise`; pooled connections and transaction wrapper
- Zod validation, scrypt password hashing, database-backed sessions
- Radix UI primitives, Lucide icons, Embla carousel, Sonner notifications
- PDFKit quotation generation
- Browser-local retail cart, wishlist, and recently viewed state

The application includes a public retail storefront, guest/registered checkout, customer accounts, B2B registration/login/catalogue/quotation workflows, and an administrator dashboard. MySQL is reachable in the audited environment with 22 tables and 77 products.

## Surface inspected

Public routes exercised: `/`, `/about`, `/blogs`, `/blogs/:slug`, `/bulk-quote`, `/cancellation-policy`, `/cart`, `/category/all`, `/category/indoor-plants`, `/checkout`, `/contact`, `/faqs`, `/gifts`, `/login`, `/privacy-policy`, `/product/:slug`, `/register`, `/return-policy`, `/search`, `/services`, `/shipping-policy`, `/sitemap`, `/terms`, `/track-order`, `/wholesale`, `/wholesale/login`, `/wholesale/register`, `/wholesale/reset-password`, `/wishlist`, and a missing route.

Protected routes exercised without credentials: `/account`, `/admin`, `/wholesale/dashboard`, and `/wholesale/quotation/1`. All redirected to the appropriate login page.

Components and journeys inspected include the announcement bar, desktop/mobile headers, navigation, search UI, hero/category/product carousels, product cards, product detail controls, cart, checkout, account forms, B2B forms, chatbot, floating actions, footer, error boundary, and 404 page. Server functions, authentication, quotation access, retail order pricing/stock transactions, uploads, PDF generation, MySQL schema, migration scripts, security middleware, and environment handling were reviewed.

## Findings by severity

### Critical — unresolved operational gates

- **Production values are absent locally.** Configure a remote `DATABASE_URL`, `DATABASE_SSL=true`, final HTTPS `PUBLIC_APP_URL`, and the authenticated password-reset webhook in the host secret manager. Do not include the temporary MySQL administrator credential in production.

### Critical — fixed in code

- **Serverless-incompatible private file storage.** Documents now use private MySQL BLOB storage with signature, MIME, size and filename validation. Registration is transactional; PDFs are generated in memory. A guarded legacy read fallback and import command preserve existing records.

### High — fixed

- Retail sessions could fall through B2B session lookup and quotation authorization logic. Actor types are now explicitly restricted before returning B2B identity or quotation data.
- The admin data payload selected every B2B customer column, including `password_hash`. It now selects an explicit safe column list.
- The canonical fresh-install schema declared guest-order `customer_id` as non-null even though the checkout supports guests. It is now nullable and aligned with the upgrade script.
- Guest retail orders were hidden from the admin dashboard by an inner customer join. The query now uses a left join and the order's captured contact details as fallback.
- A fabricated placeholder GSTIN was printed on generated B2B quotations. It was removed; only a verified `BUSINESS_GST_NUMBER` environment value is printed.

### High — constrained or configuration-gated

- The full dependency audit now reports 0 known vulnerabilities after compatible dependency updates.
- Reset delivery now authenticates the webhook, enforces timeout/HTTP success, invalidates undelivered tokens and fails closed in production. The provider URL and secret still need configuration and staging verification.
- `PUBLIC_APP_URL` is still local/placeholder-class configuration and `DATABASE_SSL` is not enabled in the audited environment. Production values must be set and verified. Local MySQL use may legitimately keep SSL disabled.

### Medium — fixed

- Successful B2B/admin logins did not clear their attempt counter and B2B/admin identifiers shared the same rate-limit namespace. Successful attempts now clear and actor namespaces are separated.
- The checkout strict-TypeScript errors were corrected.
- `/track-order` previously always returned a hard-coded failure. It now performs a validated order-number/mobile lookup and returns limited order status fields.
- The product detail page overflowed horizontally at 320 px because flex/grid children retained intrinsic widths. Minimum-width constraints were added and the fix was verified at 320 px.
- Repository formatting failures were resolved without redesigning the UI.
- Generated Vercel/browser artifacts are excluded from ESLint; the standard lint command now completes with zero errors and warnings.
- Registration, password-reset, tracking, order and quotation endpoints now use hashed source/subject rate limits.
- The browser quotation no longer displays a fabricated GSTIN; it displays `BUSINESS_GST_NUMBER` only when configured.
- Unverified named testimonials were replaced with factual service-expectation content.
- Missing public canonical metadata and generic authentication descriptions were corrected.

### Medium/Low — unresolved

- Dynamic database-backed `/sitemap.xml` and `/robots.txt` routes now exist, and route-specific titles/descriptions or `noindex` directives were added. Final canonical-host and Open Graph image confirmation remain.
- The root Organization JSON-LD is minimal and lacks a verified canonical URL, logo URL, address, and contact point. Do not add these until production URLs and business details are confirmed.
- The main client entry is 394.91 kB (119.33 kB gzip). This is acceptable for a feature-rich storefront but should be profiled; admin and catalogue-heavy code should remain route-split.
- Login limiting now combines hashed account, source-IP and account/source keys. Vercel proxy headers are trusted automatically; other proxies require explicit `TRUST_PROXY=true`.
- Database rollback scripts, automated backups, restore drills, observability, alerting, and a documented rollback owner were not found.

## Security assessment

Positive controls verified in code: parameterized SQL, Zod input validation, scrypt salted password hashes, timing-safe comparison, random session tokens, HttpOnly/SameSite cookies, production Secure cookies, CSRF middleware on server functions, CSP, HSTS in production, frame denial, MIME sniffing prevention, permissions policy, role checks on privileged mutations, ownership checks on B2B quotations, stock updates inside transactions, and upload size/type limits.

No secrets were printed, overwritten, or committed. `.env`, `.data`, and Vercel output are ignored. Environment review used presence/policy booleans only.

Unresolved risks are production provider configuration and lack of authenticated penetration tests. No destructive or live security testing was performed.

## Performance and responsive results

The production build succeeded. Largest emitted static images observed in build output were approximately 462 kB; CSS was 111.90 kB (18.40 kB gzip), and the main client entry was 394.91 kB (119.33 kB gzip).

Local Chromium navigation at 1440×1000 on the development server, unthrottled, measured approximately 291 ms TTFB, 483 ms DOMContentLoaded, and 505 ms load. This is a developer-machine diagnostic, not a production Core Web Vitals result. LCP/INP/CLS were not reliably captured in this environment and must not be treated as zero. Run Lighthouse and real-user monitoring against the deployed preview.

Widths 320, 375, 390, 430, 768, 1024, 1280, 1440, and 1920 were checked on representative home, listing, product, checkout, and B2B registration routes. The only discovered horizontal overflow was the 320 px product page; it was fixed and retested. Reduced-motion CSS produced near-zero transition duration. Screenshots are in `output/playwright/audit-product-320.png` and `output/playwright/audit-home-1440.png`.

## Accessibility

Browser accessibility snapshots confirmed landmarks, headings, labelled search/forms, named icon buttons, breadcrumb navigation, dialog semantics for mobile navigation, and status content. Touch-target improvements already present in the working tree were retained. Reduced-motion behavior was verified.

Automated axe/WCAG scanning, contrast measurement, screen-reader testing, full keyboard traversal, focus-order checks, and zoom/reflow testing were not completed. These remain required manual/automated checks before release.

## Final decision

**NOT READY FOR THE MAIN DOMAIN.** The code-level storage blocker and local database schema are resolved, the Vercel artifact builds, checkout is enabled, and negative tracking works. Configure a remote production database with TLS, the final HTTPS public URL, and reset-delivery secrets; remove the temporary administrator credential; then run `npm run validate:production` and repeat authenticated staging tests before deployment.
