# Aaradhya Rose Nursery E-commerce QA and Production Readiness Report

**Audit date:** 7 December 2026 (Asia/Calcutta)

**Audited revision:** `7efaa1a` plus the fixes listed in section 10

**Application:** React 19, TanStack Start/Router, MySQL, Nitro/Vercel

**Local URL:** `http://127.0.0.1:4174`

**Live URL:** `https://aaradhya-nursary.vercel.app`
**Final verdict:** **NOT PRODUCTION READY**

## 1. Executive summary

The storefront source is well advanced and the current revision builds successfully. Static analysis, TypeScript, the Vercel production build, dependency audit, 35-route local HTTP sweep, responsive button matrix, principal cart/wishlist controls, mobile navigation, security headers, robots file, sitemap and core database integrity checks passed.

The live deployment is not production-ready. The live health endpoint returned HTTP 503 with `{"status":"degraded","database":"unreachable"}`, and live checkout returned HTTP 500. The production configuration validator also failed six required controls. These failures prevent verified authentication, checkout, order placement, inventory updates, admin operations and wholesale workflows in production.

The connected local database is reachable and its existing order/document integrity checks pass, but it is missing two tables required by current application code: `retail_addresses` and `retail_password_reset_tokens`. The existing-database upgrade script did not create those tables and the status script did not report them. Both scripts were corrected, but the migration was not executed because this database was not explicitly identified as an isolated audit database.

No real payment, refund, email, SMS, customer-data mutation, production database mutation or destructive security test was performed.

## 2. Architecture overview

```text
Browser
  React 19 + TanStack Router
  localStorage: cart, wishlist, recently viewed
  HttpOnly cookies: retail, wholesale and admin sessions
        |
TanStack server functions
  Zod validation, CSRF middleware, role/ownership checks
  login rate limiting and server-side price/stock calculation
        |
MySQL
  catalog, customers, sessions, orders, offers, quotations, documents
        |
Vite -> Nitro Vercel output -> Vercel Node.js runtime
```

Verified implementation properties:

- SQL values use prepared statements; dynamic `IN` clauses create only `?` placeholders.
- Retail checkout locks product rows with `FOR UPDATE`, recalculates totals server-side and conditionally decrements stock.
- Passwords use salted scrypt hashes; sessions use random identifiers.
- Retail, wholesale and admin sessions and authorization helpers are separated.
- Cookies are HttpOnly, SameSite=Lax and Secure in production.
- Server functions use TanStack CSRF middleware.
- Uploads are MIME/signature/size checked and private document content is stored in MySQL.
- Admin cancellation restores stock transactionally and repeated cancellation is idempotent.

## 3. Test accounting

The table counts defined checks and Playwright cases. A browser-runtime crash is classified as blocked when no application assertion ran.

| Test group                                                  |   Total | Passed | Failed | Blocked | Skipped |
| ----------------------------------------------------------- | ------: | -----: | -----: | ------: | ------: |
| Lint, TypeScript, build, dependency and configuration gates |       6 |      5 |      1 |       0 |       0 |
| Local HTTP route/status sweep                               |      35 |     35 |      0 |       0 |       0 |
| Playwright cross-browser cases                              |      80 |     37 |      0 |       9 |      34 |
| Live route/health checks                                    |       8 |      6 |      2 |       0 |       0 |
| Database readiness and integrity checks                     |      12 |      9 |      3 |       0 |       0 |
| **Total**                                                   | **141** | **92** |  **6** |   **9** |  **34** |

Playwright project accounting:

- Chromium: 19 passed, 1 admin-authenticated case skipped.
- WebKit: 9 passed, 11 single-browser/credential-dependent cases skipped.
- Mobile Chromium: 9 passed, 11 single-browser/credential-dependent cases skipped.
- Firefox: 9 blocked by repeatable `browserContext.newPage: Target crashed`; 11 intentionally skipped. The crash reproduced with one worker before page assertions.
- The Windows Playwright dev-server process intermittently remained alive after completed assertions and required manual termination. Assertion results and traces were retained.

## 4. Complete testing checklist

| Area                                     | Status                                | Evidence/result                                                                  |
| ---------------------------------------- | ------------------------------------- | -------------------------------------------------------------------------------- |
| Codebase/routes/configuration inventory  | Passed                                | React/TanStack/MySQL/Vercel architecture and 35 representative routes mapped.    |
| ESLint and TypeScript                    | Passed                                | `npm run lint` and `npx tsc --noEmit`, zero errors.                              |
| Production build                         | Passed                                | Vercel/Nitro output generated.                                                   |
| Dependency vulnerabilities               | Passed after fix                      | `npm audit --audit-level=low`: zero vulnerabilities.                             |
| Production environment validation        | Failed                                | Six configuration errors; see C-01.                                              |
| Public/local routes                      | Passed locally                        | Content routes 200; auth/canonical redirects 307; unknown route 404.             |
| Header/footer/navigation/breadcrumbs     | Passed sampled checks                 | Desktop and mobile navigation controls usable.                                   |
| Responsive layout                        | Passed sampled matrix                 | Catalog checked at 320, 375, 390, 480, 768, 1024, 1280, 1440 and 1920 px.        |
| Button names/clipping/overflow           | Passed sampled inventory              | Nine representative routes at 320, 768 and 1280 px.                              |
| Accessibility/keyboard focus             | Passed sampled checks                 | Named controls and visible >=2 px primary-action outline.                        |
| Images                                   | Passed sampled checks                 | Prioritized hero loaded; catalog screenshots captured.                           |
| Product listing/detail/search/categories | Passed locally                        | Routes render; product and search controls respond.                              |
| Cart/wishlist/quantity persistence       | Passed browser checks                 | Add, quantity and wishlist toggles worked.                                       |
| Registration/login forms                 | Partially verified                    | Forms are POST; live data plane unavailable.                                     |
| Forgot/reset password                    | Failed readiness                      | UI exists; local reset table and production delivery config missing.             |
| Address management                       | Failed schema readiness               | Code and canonical schema exist; connected DB table missing.                     |
| Checkout/order placement                 | Failed live; mutation blocked locally | Live checkout 500; no order created in non-isolated DB.                          |
| Shipping/tax/price calculation           | Passed code review                    | Server-side calculation; client totals are not trusted.                          |
| Inventory/oversell protection            | Passed code review                    | Row locks and conditional stock updates; concurrency mutation needs isolated DB. |
| Order history/tracking/cancellation      | Partially verified                    | Routes/code exist; live DB unavailable; automated refund absent.                 |
| Coupons                                  | Not Applicable                        | Offers are the implemented promotion model.                                      |
| Payment gateway/webhooks/refunds         | Not Applicable/unverified             | COD and optional UPI link exist; no card gateway or automated refund API.        |
| Admin panel                              | Partially verified                    | Authorization/CRUD reviewed; authenticated UI skipped without audit credentials. |
| Wholesale registration/quotation/PDF     | Partially verified                    | Protected code reviewed; no production/non-isolated mutations.                   |
| SQL injection                            | Passed code review                    | Prepared statements; no user-controlled SQL identifiers found.                   |
| XSS                                      | Passed sampled review                 | React escaping; controlled chart style injection only.                           |
| CSRF                                     | Passed                                | Server-function CSRF middleware, SameSite cookies, `form-action 'self'`.         |
| Broken access control/IDOR               | Passed sampled review                 | Role and quotation ownership checks present.                                     |
| Rate limiting                            | Passed code review                    | Source, subject and combined login/reset limits.                                 |
| Secret exposure                          | Passed with expected example match    | Only placeholder URL in tracked `.env.example`; real `.env` untracked.           |
| Security headers                         | Passed live                           | CSP, HSTS, nosniff, frame deny, referrer and permissions policies.               |
| Database integrity                       | Passed available checks               | Zero negative stock, duplicate SKU or tested orphans.                            |
| Database schema readiness                | Failed                                | Two required retail tables missing.                                              |
| SEO metadata/canonicals                  | Passed sampled review                 | Route-specific metadata and canonical URLs.                                      |
| Robots/sitemap                           | Passed live                           | Both 200; private routes disallowed.                                             |
| Structured data                          | Passed after fix                      | Organization plus Product/Offer and BreadcrumbList JSON-LD.                      |
| Performance                              | Measured; improvement recommended     | See section 8; no fabricated Lighthouse claim.                                   |
| Backup/recovery/monitoring               | Blocked                               | No provider evidence or credentials supplied.                                    |

## 5. Issues by severity and root cause

### Critical

#### C-01: Production database/runtime configuration is unusable

**Evidence:** live `/health` returned 503 and `database: unreachable`; live `/checkout` returned 500. `npm run validate:production` failed because the database URL is placeholder, database TLS is not production-safe, the public URL is not production HTTPS, reset webhook URL/secret are missing, and `MYSQL_ADMIN_PASSWORD` remains in runtime.

**Root cause:** deployment secrets/environment values are incomplete or incorrect.

**Impact:** production checkout, authentication, orders, inventory, admin and wholesale data operations cannot be trusted.

**Required action:** configure database/TLS/reset delivery, remove the admin credential from runtime, validate, deploy and rerun the complete live journey.

### High

#### H-01: Existing database is missing current retail schema

**Evidence:** connected MySQL has 22 tables and lacks `retail_addresses` and `retail_password_reset_tokens`; status now reports both as `upgrade required`.

**Root cause:** the upgrade script omitted later address/reset tables; the status script checked only orders/documents.

**Impact:** saved-address CRUD and retail password reset fail.

**Fix prepared:** upgrade and status scripts were corrected.

**Remaining action:** back up the intended database, run `npm run db:mysql:upgrade-catalog`, verify status, then remove the temporary admin password. This audit did not mutate the database.

#### H-02: Essential production customer journey is unverified

The live DB is unavailable and no isolated DB designation or sandbox payment provider was supplied. Registration -> login -> cart -> checkout -> order -> stock -> tracking -> cancellation cannot be certified in production.

### Medium

- **M-01 Payment/refund automation absent:** COD and optional UPI deep links exist, but no gateway API, webhook signature verification, payment idempotency record or automated refund call exists. This is acceptable only if outside approved scope.
- **M-02 Cross-browser automation unstable:** Firefox crashes before assertions and the Windows dev-server may hang after tests. Run browsers in clean CI.
- **M-03 Backups/monitoring unverified:** no restore drill, RPO/RTO, uptime alerting, error monitoring or log-retention evidence.
- **M-04 CSP permits inline scripts/styles:** live CSP is otherwise strong; move to nonce/hash policies when supported.
- **M-05 Expired sessions retained:** six expired rows remain. Authentication rejects them, but scheduled cleanup should prevent growth.

### Low

- **L-01 Bundle/image weight:** main client chunk is about 408.64 kB raw / 125.59 kB gzip; CSS is 113.03 kB / 18.70 kB gzip; several images are 270-429 kB.
- **L-02 Build warnings:** Rolldown warns about dependency-level `use client` directives; sampled runtime checks pass.

## 6. Functional assessment

Verified without persistent mutation: listing, category, product, search, responsive product controls, quick view, wishlist, cart quantities, mobile navigation, policies, 404 behavior, POST credential forms, server-side pricing and transactional stock source logic.

Implemented but not certified end to end here: retail auth/profile/addresses/reset, guest/authenticated checkout, order history/tracking, admin CRUD, wholesale registration/approval/quotation/PDF, and cancellation stock restoration.

Not applicable/outside current scope: coupon entry, generic colour variation system, card/wallet gateway flows, signed payment webhooks, automated refunds and SMS notifications.

## 7. Security audit

Positive controls include prepared SQL, Zod validation, server-side totals, scrypt hashes, random tokens, separated roles, secure cookies, CSRF middleware, login/reset rate limits, ownership checks, upload validation, strong live headers and zero current npm vulnerabilities.

Limitations: no invasive/destructive penetration test; production auth/API negative tests are blocked by DB failure; CSP nonce hardening remains; provider access, backup encryption and secret rotation were not inspectable.

## 8. Performance and SEO evidence

Simple live HTTP measurements (not Core Web Vitals):

| Route                | Status |    TTFB |   Total |      Body |
| -------------------- | -----: | ------: | ------: | --------: |
| `/`                  |    200 | 0.411 s | 0.436 s | 180,818 B |
| `/category/all`      |    200 | 0.327 s | 0.785 s | 246,450 B |
| `/product/aloe-vera` |    200 | 0.344 s | 0.537 s | 179,731 B |
| `/checkout`          |    500 | 0.333 s | 0.342 s |  49,557 B |
| `/health`            |    503 | 0.291 s | 0.292 s |      46 B |

No before/after Lighthouse claim is made because live is degraded and no equivalent baseline was available. The source uses WebP, responsive/preloaded hero assets and route chunks.

SEO evidence: robots and sitemap return 200; public routes use titles/descriptions/canonicals; private routes are noindex; Open Graph/Twitter metadata exists; Organization JSON-LD exists globally; Product/Offer and BreadcrumbList JSON-LD were added; product details are server-rendered.

## 9. Database assessment

Read-only results: connection passed; 22 tables; 90 products; 41 indoor products; zero negative stock, duplicate SKUs, orphan retail items, orphan quotation items or orphan documents; zero legacy documents awaiting import; six expired sessions; retail address and reset-token tables missing.

The database was not confirmed as isolated, so CRUD, concurrent purchase, cancellation and migration mutations were not executed.

## 10. Files modified and fixes

| File                                | Change                                                                | Verification                                             |
| ----------------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------- |
| `package-lock.json`                 | `minimatch` 11.0.8 -> 11.0.10.                                        | Audit zero; installed tree 11.0.10.                      |
| `scripts/mysql-upgrade-catalog.mjs` | Idempotent address/reset table creation.                              | Lint/type/build pass; execution pending backup/approval. |
| `scripts/mysql-status.mjs`          | Explicit checks for both tables.                                      | Correctly reports `upgrade required`.                    |
| `tests/e2e/button-audit.spec.ts`    | Prevent duplicate mobile matrix; allow 27-route inventory 90 seconds. | Inventory passes Chromium in 32.3 seconds.               |
| `src/routes/product.$slug.tsx`      | Product/Offer and BreadcrumbList JSON-LD.                             | Lint, type and production build pass.                    |
| `ECOMMERCE_QA_REPORT.md`            | Current evidence and verdict.                                         | Reviewed against command/browser outputs.                |

## 11. Evidence

- Screenshots: `output/playwright/button-audit/catalog-320.png` through `catalog-1920.png`.
- Browser traces/failure contexts: `output/playwright/test-results/`.
- Generated production output: `.vercel/output/` (not for source control).
- Commands: lint, TypeScript, npm audit, production build/validator, MySQL status, Playwright projects and read-only HTTP/MySQL checks.

## 12. Deployment readiness checklist

- [x] Lint, TypeScript and production build pass.
- [x] Dependency audit has zero vulnerabilities.
- [x] Live security headers, robots and sitemap pass.
- [x] Responsive catalog evidence captured.
- [ ] Back up the intended database and verify restore.
- [ ] Run corrected schema upgrade; all status checks must be ready.
- [ ] Configure production database URL/TLS and HTTPS public URL.
- [ ] Configure reset webhook URL/secret.
- [ ] Remove `MYSQL_ADMIN_PASSWORD` from runtime.
- [ ] Make live `/health` and `/checkout` return 200.
- [ ] Run retail auth/reset/address/order/stock/tracking with synthetic users.
- [ ] If UPI/gateway is in scope, test success/failure/cancel/pending/refund in sandbox.
- [ ] Run authenticated admin and wholesale journeys.
- [ ] Stabilize Firefox/CI browser execution.
- [ ] Configure monitoring and prove backup/restore readiness.
- [ ] Run Lighthouse/Core Web Vitals after live is healthy.

## 13. Final verdict

**NOT PRODUCTION READY**

Critical live database connectivity and checkout failures remain. The database also requires a controlled schema upgrade, and essential production customer/admin/payment journeys cannot be certified until those blockers are resolved. Source fixes reduce risk but do not make the deployed system production-ready by themselves.
