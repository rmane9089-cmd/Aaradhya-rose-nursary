# Aaradhya Rose Nursery — E-commerce QA & Production Readiness Report

**Audit date:** 2 December 2026 (Asia/Calcutta)

**Application:** TanStack Start / React 19 / MySQL / Vercel Nitro

**Live URL tested:** `https://aaradhya-nursary.vercel.app`

**Local audit URL:** `http://127.0.0.1:4174`

**Isolated database:** `aaradhya_audit_20261202_qa`
**Final verdict:** **NOT READY FOR PRODUCTION — CRITICAL ISSUES FOUND**

## 1. Executive summary

The source application is substantially built and the principal retail, administration, and wholesale journeys work correctly against a clean isolated MySQL database. A guest COD purchase completed end to end, totals were recalculated on the server, inventory decreased atomically, the order was trackable, an admin could manage it, and the wholesale registration/approval/quotation/PDF journey also completed.

The deployed application is not production-ready. Its database/runtime configuration is unavailable or invalid: the live checkout returns HTTP 500, retail and wholesale sign-in return a temporary-unavailable error instead of evaluating credentials, and the live sitemap returns HTTP 500. The production configuration validator independently confirms that the database URL, TLS, public URL, password-reset webhook, and runtime credential separation are incomplete.

The remaining release blockers are the broken live data/authentication plane, incomplete payment/refund capability, lack of verified backups and external monitoring, misleading/mismatched product media, unconfigured production password-reset delivery, and absence of an automated regression suite. A source-only fix is not live until the connected branch is deployed and smoke-tested.

## 2. Test accounting

| Test group                                      | Executed |  Passed | Failed | Blocked |
| ----------------------------------------------- | -------: | ------: | -----: | ------: |
| Build, typing, dependencies, configuration      |        6 |       5 |      1 |       0 |
| Local route and HTTP-status sweep               |       31 |      31 |      0 |       0 |
| Responsive layout matrix (9 routes × 6 widths)  |       54 |      54 |      0 |       0 |
| Representative accessibility DOM checks         |        8 |       8 |      0 |       0 |
| Retail account, cart, checkout, order, tracking |       17 |      14 |      3 |       0 |
| Administration workflows                        |       12 |      12 |      0 |       0 |
| Wholesale registration, approval, quotation     |       13 |      11 |      1 |       1 |
| Security and data-integrity checks              |       13 |      12 |      0 |       1 |
| SEO, performance, resilience, operations        |       10 |       5 |      4 |       1 |
| **Total**                                       |  **164** | **152** |  **9** |   **3** |

Blocked items were real email delivery, real payment/refund execution, and Firefox/WebKit/physical-device coverage. No real customer, order, payment, or production-database data was created or changed.

## 3. Test environment and data isolation

- A new database, `aaradhya_audit_20261202_qa`, was created from `database/mysql-schema.sql`; the operational database was not used for mutations.
- The isolated schema now contains 23 InnoDB tables after adding retail password-reset tokens. The audited order-item, quotation-item, and customer-document relationships had zero orphans.
- The application seeded 77 catalog products into the isolated database.
- Synthetic retail, wholesale, admin, order, document, and quotation records used reserved `.test` email addresses and non-customer mobile numbers.
- Uploaded wholesale evidence used an existing project image only to exercise validation and private database storage.
- The test data and database were retained for reproducibility; they are isolated from operational data.

## 4. Architecture and codebase audit

### Architecture observed

```text
Browser (React 19 + TanStack Router)
  ├─ localStorage: cart, wishlist, recently viewed
  ├─ HttpOnly cookies: retail, B2B, admin sessions
  └─ TanStack server functions
       ├─ Zod validation and role/ownership checks
       ├─ MySQL pool + transactions + row locks
       ├─ PDF quotation generation
       └─ MySQL: catalog, customers, sessions, orders, offers, quotations, documents

Deployment: Vite build → Nitro Vercel output → Vercel Node.js runtime
```

### Positive findings

- Server/client separation is generally clear. Price, offer, shipping, inventory, authentication, and authorization decisions are performed server-side.
- Database access uses parameterized statements. Retail checkout locks product rows with `FOR UPDATE` and uses a transaction.
- Passwords use salted scrypt hashes; session identifiers are random; cookies are HttpOnly, SameSite=Lax, and Secure in production.
- Retail, wholesale, and admin sessions are separated, and protected loaders redirect unauthenticated visitors.
- Security headers include CSP, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, and Permissions-Policy.
- Uploads are limited to PDF/JPEG/PNG, capped at 700 KB, signature-checked, basename-normalized, and stored privately.

### Maintainability concerns

- There is no automated test directory or `test` script. The release currently depends on manual browser validation.
- The main client chunk is about 398 KB raw / 123 KB gzip, and the admin page chunk is about 64 KB raw.
- Product catalog seed data mixes product identity and generic imagery. A content-management verification step is required before release.
- The build succeeds, but the bundler prints many third-party `use client` directive warnings. These did not produce a runtime failure in this audit.

## 5. Retail storefront and checkout results

### Passed

- All 30 expected public/local routes returned HTTP 200; an unknown route returned the intended 404.
- Product search, category pages, detail pages, quantity controls, size/pot selections, wishlist, and recently viewed state worked.
- Cart state persisted across navigation. Two Tulsi units at ₹179 each produced ₹358 subtotal, ₹79 standard shipping, and ₹437 total.
- An invalid three-digit PIN produced a clear six-digit validation message.
- The checkout server reloaded products, recalculated prices/offers/shipping, and did not trust client totals.
- A guest COD order was created as `AR-20261202-CFDB3EAA`; its persisted line, selected options, totals, and guest details matched the confirmation.
- Tulsi stock moved from 500 to 498 after the two-unit order, the cart cleared after success, and order tracking returned the order.
- Two simultaneous attempts to consume a final unit resulted in one success and one rejection; final stock was zero, demonstrating the row-lock/conditional-update oversell defence.
- Registration, automatic sign-in, profile, password change, logout, and re-login worked locally.

### Gaps

- The deployed `/checkout` returns HTTP 500.
- The deployed retail login returns “Sign-in is temporarily unavailable” for a safe invalid-credential test, confirming the server cannot reach its authentication data plane.
- Retail customers have no forgot-password/reset journey.
- Address management is read-only and derives the most recent address from an order; there is no reusable address book.
- Coupon codes are **Not Applicable**: no coupon field or coupon service is implemented or advertised. Admin offers are applied automatically instead.

## 6. Cancellation and refund behaviour

The requested customer policy is now explicit: an eligible retail plant order may be cancelled within 24 hours if it has not shipped, and a prepaid order receives a full refund to its original payment method. COD has no prepaid amount to refund.

The original admin cancellation implementation changed only the order status and left sold inventory deducted. This was fixed in a transaction:

- the order row is locked;
- first transition to `cancelled` restores the sum of its order-item quantities;
- repeated cancellation is idempotent;
- a cancelled order cannot be reopened and accidentally create free stock.

Retest: the two-unit audit order changed from stock 498 back to 500, and a reopen attempt was rejected. Refund execution itself remains manual because no payment gateway/refund API is integrated.

## 7. Wholesale and administration results

### Wholesale passed locally

- Four-step registration validated personal, business, address, and four required document uploads.
- A pending applicant could not sign in and received the correct verification message.
- Admin document metadata and private download controls were present.
- Approval enabled B2B login.
- Wholesale products showed approved pricing, MOQ, and live stock.
- A quotation for 25 Aloe Vera units calculated ₹3,075 subtotal, ₹553.50 GST, and ₹3,628.50 total.
- Quotation `QT-B2B-2026-0001` was persisted and its PDF opened as a browser blob.

### Admin passed locally

- Invalid and valid admin authentication behaved correctly.
- Retail customers, retail orders, B2B customers/documents, quotations, products, categories, offers, notifications, and settings loaded.
- Order and payment status controls persisted changes.
- A temporary category was created and deleted successfully.
- Admin approval/reactivation worked for the isolated wholesale customer.

### Gaps

- Live wholesale authentication is unavailable for the same runtime/database reason as retail authentication.
- Retail and wholesale reset delivery still require production `PASSWORD_RESET_WEBHOOK_URL` and secret values. Retail delivery and one-time reset were verified with an isolated local webhook.
- Quotation dates are now consistently rendered in `en-IN` using the Asia/Kolkata time zone.
- Large admin tables now paginate at 25 records per page in the UI. Server-side pagination remains advisable when operational volume becomes large.

## 8. Responsive UI and accessibility

- Nine representative routes were checked at widths 320, 375, 768, 1024, 1440, and 1920 pixels: 54/54 combinations had no horizontal document overflow, one H1, and no broken images at test time.
- Eight representative pages had no unlabeled input/select/textarea, nameless button, nameless link, or image missing an `alt` attribute in the DOM audit.
- Lighthouse accessibility score was 100 for both local production preview and live homepage.
- The 375 px product page remained usable with the mobile cart/buy bar. The bar consumes meaningful vertical space and should receive a physical-device review with browser chrome and the on-screen keyboard.
- Firefox, WebKit/Safari, screen-reader task flows, zoom at 200–400%, and physical iOS/Android testing remain blocked/not executed.

Evidence:

- `output/playwright/home-desktop.png`
- `output/playwright/product-mobile-viewport.png`
- `output/playwright/product-mobile.png`

## 9. Security review

### Passed or positively verified

- Parameterized SQL, Zod schemas, ownership checks, role guards, and transaction boundaries were observed in the server code.
- Password hashing, timing-safe comparison, random session IDs, secure cookie flags, login throttling, and generic public authentication errors are present.
- CSRF origin enforcement is installed for server functions.
- Production response headers include CSP, two-year HSTS with preload, frame denial, MIME sniff prevention, strict referrer policy, and restrictive permissions policy.
- `.env` is not tracked; only `.env.example` is committed.
- `npm audit` now reports zero vulnerabilities after upgrading transitive `cross-spawn` from 7.0.6 to 7.1.2.
- Document contents are signature-checked instead of trusting the filename or MIME field alone.

### Risks and limitations

- Production validation reports that the database connection is a placeholder/non-production URL, database TLS is off, and `MYSQL_ADMIN_PASSWORD` is present in the runtime environment. The runtime must use only a least-privilege application account.
- CSP allows `'unsafe-inline'` for scripts and styles. Move to nonces/hashes when feasible.
- This was an application audit, not an independent external penetration test or DAST scan.
- Rate limiting is application/database-backed; its behaviour under a distributed attack and proxy-header configuration was not load-tested.

## 10. Database, inventory, and data integrity

- Clean schema creation and catalog seed passed.
- Foreign-key structure, InnoDB engines, and inspected orphan checks passed.
- Checkout uses a transaction, locks selected product rows, validates current active state/stock, inserts order and lines, and decrements stock conditionally.
- The controlled concurrency test prevented overselling the last unit.
- Order cancellation stock restoration was missing and is now fixed and retested.
- There is no repository-owned backup job, restore command, retention policy, or recorded restore drill. The README recommends provider-managed encrypted backups, but recommendation is not evidence of an operational backup.

## 11. Payments

- COD creation works locally.
- UPI is disabled when `UPI_ID` is absent; this is safer than accepting an unrouteable payment.
- There is no payment-gateway SDK/API, signed payment webhook, server-side payment verification, idempotency key, automated capture, or refund API.
- Real success/failure/refund testing is therefore **Not Applicable / Blocked** until a provider is integrated.
- The unsupported “100% secure payments” and static UPI claims were removed. The footer now states that COD is available and online payment appears only when configured.

## 12. Performance, load, and resilience

### Lighthouse — live homepage

| Category/metric     |       Result |
| ------------------- | -----------: |
| Performance         |           83 |
| Accessibility       |          100 |
| Best Practices      |          100 |
| SEO                 |          100 |
| FCP                 |        2.0 s |
| LCP                 |        4.2 s |
| TBT                 |        90 ms |
| CLS                 |            0 |
| Transfer / requests | 814 KiB / 41 |

### Lighthouse — local production preview

Performance 78, accessibility 100, best practices 100, SEO 92, FCP 2.4 s, LCP 5.1 s, TBT 30 ms, CLS 0, 864 KiB over 42 requests. The local SEO reduction was caused by the preview environment's intentionally invalid HTTP `PUBLIC_APP_URL`; the live robots file is valid.

A controlled local smoke-load of 50 requests in five batches of ten had zero failures, p50 75 ms, p95 168 ms, and max 187 ms. This is a smoke test, not a soak/capacity test and does not establish production concurrency limits.

Primary performance work: preload/prioritize and right-size the LCP hero, improve cache lifetimes for immutable images, reduce render-blocking resources, and remove unused JavaScript. Evidence is stored in:

- `output/playwright/lighthouse-live.json`
- `output/playwright/lighthouse-preview.json`
- `output/playwright/lighthouse-local.json` (development-server comparison only)

## 13. SEO and discoverability

- Public pages provide titles, descriptions, canonical links, Open Graph metadata, and structured data.
- `robots.txt` is live, returns HTTP 200, and excludes account/admin/checkout/wholesale-private areas.
- The live `sitemap.xml` returns HTTP 500 because it depends on the unavailable production database. A source fix now falls back to the bundled catalog, but it must be deployed and verified.
- Unknown routes correctly return HTTP 404.
- Account, checkout, admin, and other private pages use redirects and/or `noindex` as appropriate.

## 14. Policy review

The working tree contains updated Terms, Privacy, Shipping, Return/Refund, and Cancellation pages tailored to the nursery. The cancellation page now states the requested 24-hour cancellation/full-prepaid-refund rule and directs customers to phone, WhatsApp, or email rather than claiming a non-existent in-account cancellation button.

Policy/application consistency still requires:

- a documented staff process and SLA for receiving cancellation requests;
- a payment-provider refund path before prepaid payments are enabled;
- proof that refund timing and shipping promises match actual operations;
- legal review for Indian consumer, privacy, tax, and ecommerce obligations. This QA review is not legal advice.

## 15. Issue register

| ID     | Severity     | Status  | Finding                                                                                                                     | Required action                                                                                                                                      |
| ------ | ------------ | ------- | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| QA-001 | **Critical** | Open    | Live database/runtime plane is broken: checkout 500; retail/B2B auth unavailable; sitemap 500                               | Configure production MySQL URL and TLS, run schema/migrations, set HTTPS public URL, remove admin DB credentials, redeploy, and run live smoke tests |
| QA-002 | **High**     | Partial | UPI/payment/refund is not production-capable; unsupported storefront claims are removed                                     | Integrate and verify a gateway with signed webhooks, idempotency, reconciliation, and refunds, or launch COD-only                                    |
| QA-003 | **High**     | Partial | Database-aware `/health` endpoint added; no verified backups, restore drill, alerting, or error-monitoring service          | Enable encrypted managed backups/PITR, perform a restore drill, and connect health/runtime/checkout/auth alerting                                    |
| QA-004 | **High**     | Open    | Product media is not trustworthy: Tulsi detail displays a red hibiscus image; generic imagery appears reused                | Verify all 77 products against supplier/source photos before accepting orders                                                                        |
| QA-005 | **High**     | Partial | Cross-browser public smoke suite added; authenticated revenue/admin mutation coverage remains manual                        | Extend CI coverage to checkout, stock, cancellation, admin, and wholesale mutations against an ephemeral database                                    |
| QA-006 | **High**     | Partial | Retail one-time password recovery is implemented and locally verified; production retail/wholesale delivery is unconfigured | Configure the production reset webhook and secret, then verify real delivery for both account types                                                  |
| QA-007 | **Medium**   | Partial | Responsive hero preload and explicit first-image priority added; deployment measurement is pending                          | Deploy, rerun Lighthouse, then optimize source media/caching if LCP remains above target                                                             |
| QA-008 | **Medium**   | Open    | CSP permits unsafe inline scripts/styles                                                                                    | Adopt nonces/hashes and remove unsafe-inline where supported                                                                                         |
| QA-009 | **Medium**   | Fixed   | Saved-address CRUD, default selection, ownership checks, and checkout prefilling added                                      | Apply the new table migration during deployment and verify live                                                                                      |
| QA-010 | **Medium**   | Partial | Admin products/customers/orders/quotations paginate at 25 rows client-side                                                  | Move paging/filtering server-side when data volume requires it                                                                                       |
| QA-011 | **Medium**   | Fixed   | Quotation date values previously serialized/rendered incorrectly                                                            | Verified `02 December 2026` / `17 December 2026` in browser; PDF uses the same formatter                                                             |
| QA-012 | **Low**      | Open    | Build emits many third-party module-directive warnings                                                                      | Track upstream bundler/package compatibility and keep a warning baseline                                                                             |
| QA-013 | **Low**      | Partial | Automated public flows pass in Chromium, Firefox, WebKit, and mobile Chromium; physical devices remain untested             | Add physical iOS/Android and screen-reader checks                                                                                                    |
| QA-014 | **Low**      | Fixed   | Mobile sticky purchase bar reduced and safe-area padding added                                                              | 320 px automated overflow and visibility check passes                                                                                                |

## 16. Fixes applied during this audit

| Fix                                                                                        | Verification                                                             |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| Upgrade vulnerable `cross-spawn` 7.0.6 → 7.1.2                                             | `npm audit`: zero vulnerabilities                                        |
| Restore inventory on first order cancellation and prevent unsafe reopen                    | Stock 498 → 500; reopen rejected                                         |
| Align Cancellation Policy to 24-hour/full-prepaid-refund requirement                       | Route renders updated text; build passes                                 |
| Remove fabricated generated ratings/review counts and fake “verified buyer” reviews        | Source defaults to zero and product page shows no-reviews state          |
| Remove hard-coded “2 reviews” account message                                              | Account now uses a neutral empty state                                   |
| Add sitemap bundled-catalog fallback when DB is unavailable                                | Type-check/build pass; requires deployment verification                  |
| Repair invalid admin category slug HTML pattern                                            | Browser console regex error eliminated by valid pattern                  |
| Add retail password recovery with expiring, one-use hashed tokens and session invalidation | Local webhook request, reset, and subsequent sign-in all passed          |
| Add database-aware `/health` endpoint                                                      | Returned HTTP 200 with `database: reachable` against isolated audit DB   |
| Remove unsupported payment-security and static UPI footer claims                           | Browser snapshot shows COD and conditional online-payment wording        |
| Remove placeholder account review/track-order tabs and clarify delivery address            | Authenticated account snapshot shows only functional/scoped areas        |
| Paginate the five largest admin views at 25 records per page                               | Products verified moving from page 1 to page 2 of 4 for 77 records       |
| Normalize quotation date serialization and rendering                                       | Browser verified `02 December 2026` and `17 December 2026`               |
| Add saved delivery-address CRUD with default selection and checkout prefilling             | Authenticated create/default/delete flow passed with zero console errors |
| Add responsive hero preload and explicit first-image priority                              | Cross-browser test verifies the visible prioritized hero image           |
| Reduce mobile purchase bar and support device safe areas                                   | 320 px usability and overflow test passes                                |
| Add Chromium, Firefox, WebKit, and mobile-Chromium release smoke tests                     | 20/20 automated checks pass                                              |

Other policy edits already present in the working tree were preserved.

## 17. Release gate and remediation order

### Must complete before production traffic

1. Fix all production environment variables, least-privilege DB access, TLS, and schema deployment.
2. Redeploy and prove live retail login/register, wholesale login/reset, admin login, checkout, order tracking, and sitemap.
3. Decide COD-only versus a real payment provider; do not advertise or enable UPI/refunds until verified.
4. Audit and correct every product image, name, price, stock level, MOQ, and tax rate.
5. Enable backups/PITR, run a restore drill, and add error/availability alerts.
6. Add a minimal automated release suite covering the revenue and authentication paths.
7. Configure production password-reset delivery and test both retail and wholesale mail flows.

### Recommended immediately after blockers

1. Improve LCP and immutable asset caching.
2. Add address management and a real review/moderation model if those features are required.
3. Tighten CSP and expand cross-browser/accessibility/device testing.

## 18. Final production-readiness statement

**NOT READY FOR PRODUCTION — CRITICAL ISSUES FOUND**

The codebase can complete the core business journeys in an isolated local environment, and the fixes made in this audit improve correctness and trust. However, the currently deployed site cannot authenticate users or serve checkout reliably because its production data/runtime configuration is broken. It must not accept real customer traffic or payments until QA-001 through QA-006 are resolved and the deployed build passes a fresh live smoke test.
