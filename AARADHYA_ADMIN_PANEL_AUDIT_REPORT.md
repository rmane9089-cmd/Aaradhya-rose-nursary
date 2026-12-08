# Aaradhya Rose Nursery Admin Panel Audit Report

**Audit date:** 8 December 2026  
**Application:** <https://aaradhya-nursary.vercel.app/>  
**Scope:** Read-only source, database-status, configuration, security, build, and browser audit  
**Final verdict:** **NOT PRODUCTION READY**

## 1. Executive summary

The project contains a substantial admin implementation for retail customers and orders, B2B customer approval and quotations, products, categories, offers, notifications, and system settings. Server-side authorization, prepared SQL, Zod validation, CSRF middleware, secure cookies, rate limiting, server-side retail pricing, transactional retail stock deduction, and cancellation stock restoration are all positive foundations.

The system cannot currently be certified for production. The live deployment's public pages render and passed the applicable browser suite, but `/health` returns HTTP 503 with `{"status":"degraded","database":"unreachable"}`. Public catalogue pages can continue to render from the bundled source catalogue when the database is unavailable, masking failure of the data plane. Admin CRUD, live inventory, authentication, order creation, and frontend/database synchronization therefore remain unavailable or unverified in production.

Additional release blockers are the incomplete connected MySQL schema, failed production configuration validation, absent dashboard metrics, non-atomic B2B order conversion with no stock movement, and no safe isolated credentials/environment for authenticated CRUD testing. No application source or database schema was modified during this audit.

### Headline evidence

| Check | Result | Evidence |
| --- | --- | --- |
| Live public homepage | PASS | HTTP 200; security headers present |
| Live application health | **FAIL** | HTTP 503; database unreachable |
| Chromium public E2E | PASS | 19 passed, 1 authenticated-admin test skipped |
| Responsive catalogue | PASS | 320, 375, 390, 480, 768, 1024, 1280, 1440, and 1920 px |
| TypeScript | PASS | `npx tsc --noEmit` |
| Production build | PASS | Vercel/Nitro build completed outside the restricted filesystem sandbox |
| Application-targeted lint | PASS | `src`, `scripts`, `tests`, and project configs |
| Repository-wide lint | FAIL | 61 Prettier errors in generated `.github/modernize/.runtime` hook code |
| Dependency audit | PASS | 0 known vulnerabilities across 481 dependencies |
| Production configuration validator | **FAIL** | Six configuration errors; see Security and Operations |
| Connected MySQL status | **FAIL** | 90 products; retail address and retail reset schemas require upgrade |

## 2. Architecture

| Layer | Implementation |
| --- | --- |
| Frontend | React 19, TanStack Router/Start, Tailwind CSS 4, Radix UI, Sonner |
| Server | TanStack Start server functions running through Nitro/Vercel |
| Database | MySQL via `mysql2`, connection pool, prepared statements, transaction-scoped connections |
| Authentication | Database-backed opaque sessions in an HTTP-only SameSite cookie; admin, B2B customer, and retail customer actor types |
| Validation | Zod schemas at server-function boundaries |
| Product catalogue | MySQL when configured; bundled `src/data/catalog.ts` fallback otherwise |
| Media | Product images as data URLs in MySQL `MEDIUMTEXT`; private B2B documents as MySQL BLOBs |
| Payments | COD and optional UPI handoff; no gateway/webhook/refund integration |
| Tests | Playwright with Chromium, Firefox, WebKit, and mobile projects configured |

The admin is implemented primarily as one large route, `src/routes/admin.index.tsx`, backed by server functions in `src/server/b2b-actions.ts`. `getAdminData` eagerly loads every customer, retail order/item, quotation, product, category, offer, product image, document descriptor, setting, quotation item, and note into a single response.

## 3. Module map and customer-facing relationship

| Admin module | Customer-facing consumer | Assessment |
| --- | --- | --- |
| Retail Customers | Registration, login, account | List/search/export only; no admin customer-status workflow |
| Retail Orders | Checkout, account history, tracking | Status/payment editing exists; no detailed order view, invoice, refund execution, or state-transition rules |
| B2B Customers | Wholesale registration/login | Approval, rejection, suspension, documents, and export exist |
| Quotations | Wholesale dashboard/PDF/WhatsApp | View, status, notes, archive, PDF, and conversion exist; conversion/inventory design is incomplete |
| Products | Retail catalogue/product page and wholesale catalogue | Broad CRUD and image controls exist; synchronization is partly overridden by bundled catalogue metadata |
| Categories | Listing navigation/filtering | CRUD and safe deactivation exist |
| Offers | Retail server-side pricing | CRUD and scheduling exist; selection priority is implicit |
| Notifications | Retail/B2B operational events | Last 50 only; mark read and entity routing exist |
| Settings | B2B GST and delivery charges | Only two numeric settings; retail shipping is hardcoded separately |
| Dashboard overview | None | **Missing**; no metrics, trends, recent activity, low stock, or action queue |
| Website content/CMS | Homepage, blogs, policies, contact content | **Missing**; regular content changes require code deployment |

## 4. Test plan used

The following plan was prepared before creating this report. Persistent mutation was intentionally excluded because an isolated database and audit accounts were not supplied.

| Area | Planned safe checks | Mutation-dependent checks |
| --- | --- | --- |
| Architecture | Routes, server functions, schema, data sources, integrations | None |
| Dashboard | Module/metric presence, query origin | Compare metric values to isolated DB |
| Products/categories/offers | Validation, authorization, SQL, UI controls, public data mapping | Create/update/deactivate/delete and verify storefront |
| Retail | Server-side totals, offers, shipping, stock transaction, tracking privacy | Place/cancel/refund synthetic order |
| Wholesale | Approval gates, price protection, ownership, quote snapshots | Approve buyer, quote, convert, cancel |
| Inventory | Locks, guarded decrements, cancellation restore | Concurrent limited-stock orders |
| Media | Type/size limits, storage, replacement/deletion logic | Upload/replace/delete isolated images |
| Security | Auth guards, IDOR, CSRF, injection, XSS, cookies, headers, dependencies | Authenticated negative API and upload tests |
| UI/UX | Public buttons, focus, overflow, responsive screenshots | Authenticated admin interaction matrix |
| Quality | TypeScript, lint, build, dependency audit | Load test and provider observability |

## 5. Test execution summary

### Passed

- Live Chromium E2E: 19 applicable tests passed in 29.4 seconds.
- Catalogue button visibility/alignment and page-level overflow passed at nine widths from 320 to 1920 px.
- Representative public pages exposed named, unclipped buttons at mobile, tablet, and desktop sizes.
- Mobile menu, quick view, wishlist, quantity, cart, login recovery, credential-form POST methods, focus visibility, hero loading, cancellation-policy content, mobile product overflow, and real 404 behavior passed.
- TypeScript passed.
- Application-targeted ESLint passed with zero findings.
- Production build passed and generated Vercel output.
- `npm audit --json` reported zero known vulnerabilities.
- Live headers include CSP, HSTS, `nosniff`, frame denial, referrer policy, and restrictive permissions policy.
- Read-only MySQL status connected successfully and counted 90 products, including 41 indoor products.

### Failed

- Live `/health`: HTTP 503, database unreachable.
- Production configuration validation: placeholder/non-production database and public URL settings, database TLS disabled, reset webhook URL/secret missing, and `MYSQL_ADMIN_PASSWORD` present in runtime configuration.
- Connected database schema: `retail_addresses` and `retail_password_reset_tokens` require upgrade.
- Whole-repository lint: 61 formatting errors under `.github/modernize/.runtime`; application code itself passes the targeted lint command.

### Blocked

- Admin login and every authenticated admin button/action: no isolated `ADMIN_AUDIT_EMAIL` and `ADMIN_AUDIT_PASSWORD`.
- Actual dashboard figures: dashboard does not exist and live database is unreachable.
- Product/category/offer CRUD and storefront synchronization.
- Retail registration/login, order placement, positive tracking, status updates, cancellation, stock restoration, and refund.
- B2B registration/approval/login, quotation creation, PDF download, conversion, and wholesale stock consistency.
- Image upload/replacement/deletion against isolated records.
- Database concurrency and oversell tests.
- Backup/restore, monitoring, audit-log, and provider configuration verification.

### Skipped or not applicable

- Real payment transactions were not attempted. There is no integrated payment gateway; COD and optional UPI handoff are the implemented methods.
- Destructive penetration testing and production-customer-data mutation were excluded by scope.
- Authenticated visual screenshots were not fabricated from unauthenticated or mocked data.

## 6. Findings and root causes

### P0 — Critical

#### P0-01: Live database/data plane is unavailable

**Evidence:** public `/` returns 200, while `/health` returns 503 and `database: unreachable`.  
**Root cause:** deployed database connection/configuration is invalid or unavailable. The bundled catalogue fallback allows public pages to appear functional.  
**Impact:** admin access, CRUD, retail/B2B authentication, orders, inventory, quotations, and synchronization cannot be trusted.  
**Business benefit of fixing:** restores the actual commerce and back-office system rather than only the static storefront.  
**Complexity:** Medium, primarily deployment/database operations; may become High if data recovery is needed.  
**Affected modules:** All data-backed modules.

#### P0-02: Production environment validation fails

**Evidence:** `npm run validate:production` reports six errors, including a non-production database URL, disabled DB TLS, missing reset delivery configuration, and an administrative MySQL password in runtime.  
**Root cause:** local/deployment runtime values do not meet the project's own production contract.  
**Impact:** insecure or broken database/reset behavior and excess credential exposure.  
**Business benefit of fixing:** establishes a repeatable, enforceable release gate.  
**Complexity:** Small–Medium.  
**Affected modules:** Deployment, authentication, password reset, database security.

### P1 — Essential

#### P1-01: Connected database is behind the application schema

`retail_addresses` and `retail_password_reset_tokens` are missing. Address management and retail password recovery will fail even if connectivity is restored. Back up the intended database, run the reviewed idempotent upgrade in a controlled maintenance window, and rerun status checks. **Complexity: Small–Medium.**

#### P1-02: No admin dashboard exists

The initial tab is Retail Customers. There are no cards or calculations for total products/categories/customers, retail/wholesale orders, revenue, pending/completed work, availability, low stock, or recent activity. The nursery owner lacks an operational starting point. Add a small, source-backed overview with actionable counts and links, not a complex BI system. **Complexity: Medium.**

#### P1-03: B2B conversion is not an inventory transaction

Changing a quotation to `converted to order` inserts a summary `orders` row but does not lock products, validate current availability, decrement stock, or create order-item snapshots. The quotation status update, note, order insert, and notification are not enclosed in one transaction. Repeating the same status can create repeated notifications. This can oversell stock and leave partial state. **Complexity: Medium–High.**

#### P1-04: UPI pending orders reserve stock indefinitely

Retail order creation decrements stock immediately for both COD and UPI. UPI starts as `payment_pending`, but no expiry/reconciliation job releases abandoned reservations. Stock can become artificially unavailable. Add an idempotent payment/expiry state machine or defer final deduction until verified payment while maintaining a reservation ledger. **Complexity: High** if a real gateway is introduced; **Medium** for an expiry-based reservation design.

#### P1-05: Retail order status/payment combinations are not constrained

The admin can independently select any order and payment status. Invalid combinations such as delivered/failed or cancelled/paid are possible, and there are no transition rules, reason capture, or refund execution. Cancellation restores stock once, which is good, but payment handling is only a label. Implement a minimal state-transition policy and require cancellation/refund notes. **Complexity: Medium.**

#### P1-06: Product save and image replacement are not atomic

Category creation, product update/insert, deletion of existing images, and insertion of new images occur outside one transaction. A failed image insert can leave a saved product with a partially replaced gallery. Wrap the full operation in a transaction and validate data-URL content/signature server-side. **Complexity: Medium.**

#### P1-07: Product deletion does not account for retail order references

The delete decision checks `quotation_items` only. A product referenced by `retail_order_items` can reach the hard-delete path and fail on the foreign key rather than being archived cleanly. Check both histories and default to soft deletion for any sold/quoted product. **Complexity: Small.**

#### P1-08: Admin changes are not always the final storefront source of truth

`catalog-actions.ts` contains hardcoded retired slugs and may override database name, description, pot type, and galleries from the bundled catalogue for selected products. Source-only or absent images also fall back to bundled assets. This can make admin edits appear not to synchronize. Move intentional migration compatibility into explicit database fields or a documented one-time migration; the database should become authoritative when configured. **Complexity: Medium.**

#### P1-09: Offer precedence is implicit

When multiple active offers match, the first row returned by descending ID wins. There is no priority, exclusivity rule, or admin warning about overlap. This can produce unexpected prices. Add an explicit priority/exclusivity policy and preview the effective price before saving. **Complexity: Medium.**

#### P1-10: Admin CRUD and synchronization remain unverified

No isolated admin account/database was supplied and the live database is down. Code presence is not execution evidence. All create/update/delete, image, visibility, retail order, wholesale enquiry, and banner scenarios remain blocked. **Complexity: Medium test effort after environment repair.**

### P2 — Recommended

#### P2-01: Admin payload and pagination will not scale

`getAdminData` loads all rows for most modules and the UI paginates arrays in memory. Product images stored as data URLs are also included. Add server-side pagination, search/filter parameters, compact list projections, and detail-on-demand. **Complexity: Medium.**

#### P2-02: Admin architecture is difficult to maintain

The admin page is a single file of roughly 1,950 lines with nine modules and shared state. Split it by module while preserving the current design and server contracts. **Complexity: Medium.**

#### P2-03: Media storage is operationally expensive

Up to eight 5 MB images may be stored as base64 `MEDIUMTEXT`, increasing payload size and database load. There is no server-side recompression, dimension validation, WebP conversion, or deduplication. Use managed object storage with immutable keys and database references, plus thumbnail generation and safe reference counting. **Complexity: Medium–High.**

#### P2-04: Content management is absent

Banners, announcement text, blogs, policies, contact details, seasonal sections, and corporate content remain code-managed. Add only the fields the nursery owner changes regularly; avoid a generic page builder. **Complexity: Medium–High**, phased by content type.

#### P2-05: Inventory lacks operational controls

There is no low-stock threshold, stock movement ledger, adjustment reason, purchase/restock entry, or bulk stock update. A small stock ledger and low-stock queue would materially help daily nursery operations and auditability. **Complexity: Medium.**

#### P2-06: UI feedback and workflow safety are inconsistent

Some destructive actions use native `confirm`/`prompt`; order selects save immediately on change; there is no consistent busy/disabled state or duplicate-action protection across all admin actions. Replace these with accessible branded dialogs, explicit Save where risk is meaningful, and per-action loading states. **Complexity: Small–Medium.**

#### P2-07: Public mobile cards are dense

The 320 px screenshot passes overflow checks, but two-column product cards produce truncated names and tightly packed controls. Consider a one-column or wider horizontal card below approximately 360 px, while preserving the current brand. **Complexity: Small.**

#### P2-08: Repository lint scope is noisy

The standard lint task includes generated `.github/modernize/.runtime` code and fails on 61 formatting findings while application-targeted lint passes. Exclude immutable generated tooling or validate it through its owning generator. **Complexity: Small.**

#### P2-09: Security hardening opportunities

The current controls are solid, but all admins share one effective role; no admin activity log exists; the CSP allows inline scripts/styles; expired sessions rely on query-time rejection rather than scheduled cleanup. Add least-privilege roles only if multiple staff need them, record material admin changes, and move toward nonce/hash CSP. **Complexity: Medium.**

### P3 — Optional

- Product duplication for similar plant variants — **Small**.
- CSV export exists; add validated bulk import and dry-run preview only if catalogue maintenance volume justifies it — **Medium**.
- Bulk price/stock edit with audit preview and rollback record — **Medium**.
- Invoice generation for retail and converted B2B orders — **Medium**.
- Sales/inventory reports after order and payment data are trustworthy — **Medium**.
- Scheduled seasonal offers with an owner-facing calendar — core dates already exist; calendar UI **Small–Medium**.
- Admin activity log viewer — **Medium**.

## 7. Retail and wholesale workflow assessment

### Retail

Server-side product lookup, active/deleted checks, price calculation, offer calculation, shipping, historical item-price snapshots, row locks, guarded stock decrements, and transactional order creation are well designed. Standard shipping is free at Rs. 999, otherwise Rs. 79; express is Rs. 149. These values are hardcoded and are not the same admin settings used by B2B.

Gaps are payment reservation expiry, status-transition control, refund processing, order detail/invoice presentation, and end-to-end execution against a healthy isolated database.

### Wholesale

Wholesale prices are protected by approved B2B authentication, and quotation ownership checks prevent sampled IDOR paths. Minimum quantity and available stock are validated when a quote is created, and quotation line prices are snapshotted.

A quotation does not reserve stock. Conversion creates only a summary order and does not revalidate or deduct stock. There is no B2B order-item table, fulfillment workflow, cancellation/restoration behavior, or reconciliation with retail inventory. Retail and wholesale prices are separated correctly at read time, but shared-stock consistency is incomplete at order conversion.

## 8. Inventory and order assessment

| Control | Assessment |
| --- | --- |
| Prevent negative retail inventory | PASS by code review: row lock plus conditional decrement |
| Concurrent retail purchase | Sound design; live concurrency test blocked |
| Retail cancellation restore | PASS by code review; one-way cancellation prevents double restore |
| Historical retail prices | PASS: item snapshots store unit and line totals |
| Historical quotation prices | PASS: quotation items snapshot prices and names |
| Wholesale order deduction | FAIL: not implemented |
| Abandoned UPI reservation release | FAIL: not implemented |
| Low-stock indicators | FAIL: not implemented |
| Stock adjustment/audit log | FAIL: not implemented |
| Refund execution | FAIL: not implemented |

## 9. Security assessment

### Positive controls

- Scrypt password hashing with random salts and timing-safe comparison.
- Random opaque session and reset tokens; reset tokens stored as hashes.
- HTTP-only, SameSite=Lax, Secure-in-production cookies with expiry.
- Admin, retail, and B2B authorization checks on server functions.
- Approved-status gate for wholesale catalogue/prices.
- Quotation ownership validation and scoped document download.
- Prepared SQL and Zod input validation.
- Source/subject/combination rate limiting for sensitive operations.
- TanStack server-function CSRF middleware.
- Strong live security headers.
- Zero currently reported npm vulnerabilities.

### Remaining risks

- Production database credentials/configuration fail the release validator.
- Live data-backed negative authorization tests are blocked by database outage and absent audit accounts.
- Single broad admin role and no administrative change log.
- CSP contains `'unsafe-inline'` for scripts and styles.
- Uploaded product data URLs are not content-signature decoded/verified server-side; access is admin-only, which reduces exposure.
- No evidence was available for backup encryption, restore testing, log retention, alerting, or secret rotation.

## 10. Performance and maintainability

The production build succeeds. The main client bundle is approximately 408.64 kB raw / 125.59 kB gzip and CSS approximately 113.03 kB raw / 18.70 kB gzip. Several image assets are around 270–429 kB. Public pages use WebP heavily and route splitting is present.

The most material admin performance issue is not rendering but eager data loading, especially base64 images and unbounded tables. Database queries also include multiple correlated subqueries and full list loads. Measure query plans only after the production database is healthy; no API latency claim is made from the currently degraded deployment.

## 11. UI/UX and button findings

Public browser evidence shows consistent branding, visible focus, functional controls, and no page-level overflow at the tested widths. Desktop product layout is clear. The 320 px layout remains usable but visually dense, with truncated product names and closely packed controls.

Authenticated admin visual behavior is **unverified**. Source review shows horizontal tab navigation on small screens, horizontally scrollable tables, consistent button styling, search/export/pagination controls, and empty-state copy. Risks are native browser prompts, immediate order-status mutations, lack of a dashboard, and the cognitive load of nine operational tabs without an action-oriented overview.

## 12. Evidence and screenshots

- Responsive screenshots: `output/playwright/button-audit/catalog-320.png`, `catalog-375.png`, `catalog-390.png`, `catalog-480.png`, `catalog-768.png`, `catalog-1024.png`, `catalog-1280.png`, `catalog-1440.png`, and `catalog-1920.png`.
- Playwright HTML/results: `output/playwright/report/` and `output/playwright/test-results/`.
- Browser result: 19 passed, 1 skipped, Chromium, live Vercel deployment.
- Live HTTP evidence captured on 8 December 2026: `/` 200; `/health` 503 with `database: unreachable`.
- Database status: connected locally, 22 tables, 90 products, 41 indoor products, two required schemas missing.
- Static evidence: TypeScript pass, targeted lint pass, production build pass, dependency audit zero.

The screenshots demonstrate the public storefront, not authenticated admin functionality. No misleading admin screenshot is included.

## 13. Prioritized improvement roadmap

### Release recovery — P0, before any feature work

1. Repair the deployed MySQL connection and require `/health` to return 200.
2. Correct production secrets/TLS/reset configuration and make `validate:production` a deployment gate.
3. Back up and restore-test the intended database, then apply the pending idempotent schema upgrade.
4. Create an isolated staging database plus synthetic retail, B2B, and admin audit accounts.

### Core correctness — P1

1. Add B2B order items and transactional conversion with stock locking/deduction.
2. Add UPI reservation expiry/reconciliation and an explicit order/payment state machine.
3. Make product/image save atomic and correct product soft-delete reference checks.
4. Remove bundled metadata overrides from the steady-state database catalogue path.
5. Define offer precedence and effective-price preview.
6. Add a concise operational dashboard with real metrics and drill-down links.
7. Execute the full isolated CRUD/synchronization/concurrency test plan.

### Owner usability and scale — P2

1. Add server-side admin pagination/detail loading.
2. Add low-stock thresholds, adjustment history, and bulk stock/price workflow.
3. Split the admin route by module and standardize dialogs/loading/error states.
4. Move media to managed object storage with processing.
5. Add narrowly scoped content management for frequently changed content.
6. Add admin activity logging and operational monitoring.

### Optional growth — P3

Add duplication, dry-run bulk import, invoices, reporting, and offer calendar only after core data correctness and owner workflows are stable.

## 14. Remaining blockers

- Live database unreachable.
- Current production configuration invalid.
- Connected database schema incomplete.
- No isolated staging data plane.
- No audit admin/B2B/retail credentials.
- No payment sandbox or gateway implementation.
- No provider evidence for backups, restore, monitoring, logs, or secret rotation.
- Authenticated admin and end-to-end synchronization scenarios not executed.

## 15. Production-readiness verdict

**NOT PRODUCTION READY**

The public storefront's appearance and browser behavior are strong, but the live data plane is degraded and essential admin, order, inventory, and synchronization workflows are either incomplete or blocked from verification. Production readiness requires the P0 recovery items, P1 inventory/order corrections, and a complete isolated end-to-end rerun. Major feature expansion should wait until those controls pass.
