# Test Results

Executed on 23 November 2026 using the local development server and Chromium.

## Static and build checks

| Check                     | Baseline                                                                       | Final                                                          |
| ------------------------- | ------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| `npx tsc --noEmit`        | Failed: 3 checkout optional-property errors                                    | Passed                                                         |
| `npm run lint`            | Failed: Prettier errors; warnings also reported                                | Passed                                                         |
| `npx prettier --check .`  | Failed: 27 files                                                               | Passed                                                         |
| `npm run build`           | Sandboxed run failed on Windows file tracing; unrestricted baseline run passed | Passed after fixes; Vercel output generated                    |
| `npm audit --json`        | Previously 11 high, 0 critical                                                 | Passed; 0 known vulnerabilities                                |
| `npm run db:mysql:status` | Not run at first baseline                                                      | Connected; 22 tables, 77 products, both required schemas ready |

Follow-up blocker-remediation results:

- TypeScript, targeted ESLint (zero errors), Prettier, `git diff --check`, and the Vercel production build passed.
- The full dependency audit now reports 0 known vulnerabilities.
- The standard lint command excludes generated deployment/browser artifacts and passes with 0 errors and 0 warnings.
- Registration, password reset, order tracking, retail ordering and quotation creation now use hashed source/subject rate limits.
- Unverified named testimonials and the remaining browser quotation placeholder GSTIN were removed.
- Six public pages received canonical metadata; authentication and application pages received specific descriptions and `noindex` where appropriate.
- `/sitemap.xml` returned database-backed category, product, and blog URLs as XML in Chromium.
- `/robots.txt` returned the dynamic crawl policy and sitemap location after removal of the shadowing static file.
- `/wholesale/register` rendered with its unique title and no browser console errors.
- The local schema upgrade was later completed with an authorized administrator credential after a private backup; both required schemas report ready and all 77 products remain intact.
- `npm run validate:production` correctly failed on local/non-production URL, TLS, and reset-webhook configuration.

## Browser route sweep

Thirty public paths were loaded directly. All expected public pages returned HTTP 200, the intentionally missing path returned HTTP 404, every page produced an H1, no sampled image finished in a broken state, and no horizontal overflow was seen at the route-sweep viewport.

Protected navigation results:

- `/account` → `/login`
- `/admin` → `/admin/login`
- `/wholesale/dashboard` → `/wholesale/login`
- `/wholesale/quotation/1` → `/wholesale/login`

Final browser console query returned 0 errors and 0 warnings.

## Responsive matrix

Representative routes `/`, `/category/all`, `/product/tulsi-plant`, `/checkout`, and `/wholesale/register` were measured at 320, 375, 390, 430, 768, 1024, 1280, 1440, and 1920 px.

- Baseline failure: product page scroll width 358 px against 305 px client width at a 320 px viewport.
- Final result: product page scroll width 305 px equals client width 305 px; no horizontal overflow.
- Other sampled route/width combinations: passed overflow and visible-H1 checks.

Artifacts:

- `output/playwright/audit-product-320.png`
- `output/playwright/audit-home-1440.png`

## Interaction tests

| Journey                                           | Result                                                                                      |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Product PIN invalid input                         | Passed; validation message displayed                                                        |
| Add Tulsi Plant to cart                           | Passed; local cart stored and cart page showed item, quantity, pricing, shipping, and total |
| Mobile menu                                       | Passed; button expanded and labelled mobile navigation dialog rendered                      |
| Order tracking invalid order/mobile pair          | Passed; generic not-found/unavailable response displayed without data leakage               |
| Reduced motion                                    | Passed; transition duration reduced to approximately `0.00001s`                             |
| Browser direct navigation and protected redirects | Passed for sampled routes                                                                   |
| 404 fallback                                      | Passed with HTTP 404 and recovery link                                                      |

## Performance diagnostic

Local development server, Chromium, 1440×1000, unthrottled:

- TTFB: approximately 291 ms
- DOMContentLoaded: approximately 483 ms
- Load event: approximately 505 ms
- Build main client chunk: 394.91 kB / 119.33 kB gzip
- Build CSS: 111.90 kB / 18.40 kB gzip

Core Web Vitals were not reliably captured and are **NOT TESTED**, not zero. Lighthouse against a deployed preview and RUM at the 75th percentile remain required.

## Blocked or not tested

- Successful retail order placement: **NOT EXECUTED** to avoid creating a real order during the non-mutating release check.
- Positive order tracking: **BLOCKED** because no safe test order was created.
- Retail login/registration/profile/password update: **NOT TESTED** with a real account to avoid modifying customer data.
- B2B registration, document upload, approval, login, quotation creation/download: **NOT TESTED** with real business identities and administrator approval; the required BLOB schema is ready.
- Admin data management: **NOT TESTED** with administrator credentials.
- Password reset email: **BLOCKED** because webhook is unconfigured.
- UPI handoff: **BLOCKED** because `UPI_ID` is unconfigured; UI correctly disables it.
- External email, WhatsApp, social, map, and delivery integrations: **NOT TESTED** end to end.
- Database migrations, rollback, backup restoration: **NOT EXECUTED** to avoid mutating data.
- Axe, screen reader, full keyboard-only pass, contrast tooling: **NOT TESTED**.
- Cross-browser Safari/Firefox/Edge and physical-device testing: **NOT TESTED**.
- Load, concurrency, race-condition, penetration, and disaster-recovery tests: **NOT TESTED**.
