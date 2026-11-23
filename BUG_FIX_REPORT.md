# Bug Fix Report

## Blocker-remediation follow-up

- Replaced `.data/documents` writes with transactional MySQL BLOB storage and strict base64, MIME, magic-byte, filename and 700 KB request-size validation.
- Removed quotation PDF filesystem caching; authorized PDFs are generated in memory.
- Added a non-destructive legacy importer plus schema/status support for the BLOB column.
- Added authenticated, timeout-bound reset-webhook delivery with response checking and token invalidation on failure.
- Added hashed account/source/combination login throttles.
- Added `validate:production`, custom MySQL CA support, dynamic XML sitemap/robots endpoints and route metadata/noindex controls.
- Updated compatible TanStack packages. The remaining `picomatch` advisory has no patched upstream release and its build tooling is absent from the deployment artifact.
- Attempted the local schema upgrade; MySQL correctly denied `ALTER` to the app account and made no schema change.

Audit date: 18 November 2026

| Severity | Issue and root cause                                                                                          | Fix                                                                                     | Verification                                                                                               |
| -------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| High     | Retail sessions could be treated as B2B sessions because non-admin actors fell through to customer lookup.    | Reject every actor except `customer` before B2B customer lookup.                        | Type check, lint, build, protected-route browser tests.                                                    |
| High     | `getQuotation` only applied ownership rules to customer actors, allowing a retail session into the read path. | Allow only valid `admin`/`customer` actors, revalidate the actor, then apply ownership. | Type check, lint, build, code-path review. Authenticated exploit regression needs dedicated test accounts. |
| High     | Admin bootstrap data used `SELECT *` on B2B customers and returned password hashes to the browser.            | Replaced it with an explicit non-secret column list.                                    | Query review, type check, build.                                                                           |
| High     | Guest checkout and fresh schema disagreed about `retail_orders.customer_id`.                                  | Made the canonical schema nullable, matching the controlled upgrade.                    | Schema review and DB status detection. Existing DB still requires upgrade.                                 |
| High     | Admin retail-order query hid guest orders.                                                                    | Switched to a left join and contact fallbacks captured on the order.                    | SQL review and build. Requires post-migration authenticated admin verification.                            |
| High     | Quotation PDF printed a placeholder GSTIN.                                                                    | Added optional `BUSINESS_GST_NUMBER`; blank configuration prints no GSTIN.              | Type check, lint, build.                                                                                   |
| Medium   | Successful B2B/admin logins accumulated failed-attempt records and shared identifiers across actors.          | Added actor-prefixed keys and delete-on-success.                                        | Type check, lint, build.                                                                                   |
| Medium   | Checkout did not satisfy `exactOptionalPropertyTypes`.                                                        | Passed empty strings for guest defaults instead of explicit `undefined`.                | `npx tsc --noEmit` passes.                                                                                 |
| Medium   | Order tracking was a hard-coded failure message.                                                              | Added validated, minimal-field server lookup by order number and mobile.                | Browser negative-path test passes. Positive test blocked by unavailable safe test order.                   |
| Medium   | Product page overflowed at 320 px due to intrinsic flex/grid widths.                                          | Added `min-w-0` to grid/flex children and kept the action button nonshrinking.          | Browser measurement: scroll width equals client width at 320 px.                                           |
| Low      | 27 files failed Prettier and lint failed on formatting.                                                       | Applied project Prettier rules.                                                         | ESLint and Prettier checks pass.                                                                           |

## Files with semantic audit fixes

- `database/mysql-schema.sql`
- `.env.example`
- `src/server/b2b-actions.ts`
- `src/server/retail-actions.ts`
- `src/server/quotation-pdf.ts`
- `src/routes/checkout.tsx`
- `src/routes/product.$slug.tsx`
- `src/routes/track-order.tsx`

Formatting-only changes were also applied to baseline files reported by Prettier. Existing uncommitted user work was preserved; no reset, rebase, force push, commit, or deployment was performed.

## Remaining blockers

- Apply and verify the retail-order schema upgrade with backup/rollback controls.
- Replace `.data` document/PDF persistence with private durable storage compatible with Vercel.
- Configure and test reset-email delivery and production URLs/TLS settings.
- Resolve the high dependency advisory chain through a compatible framework/toolchain release.
