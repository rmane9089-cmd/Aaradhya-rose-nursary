# Deployment Checklist

Current gate: **DO NOT DEPLOY — NOT READY**

## Critical release blockers

- [x] Back up MySQL and record the restore point.
- [x] Review `scripts/mysql-upgrade-catalog.mjs` before execution.
- [x] Run the controlled catalogue/retail schema upgrade with an authorized administrator credential.
- [x] Confirm `npm run db:mysql:status` reports both required schemas as ready.
- [ ] Execute a guest COD order and a registered-customer order in staging; verify stock, totals, admin visibility, tracking, and cancellation behavior.
- [x] Remove `.data/documents` and `.data/quotations` runtime persistence; use MySQL BLOB documents and in-memory PDFs.
- [x] Add server-side upload authorization, signature/type/size validation, transactional persistence, and request-size controls.
- [x] Confirm the upgraded database reports zero legacy documents awaiting import.
- [ ] Define provider encryption, retention, deletion, malware scanning, backup, and restore procedures.

## Environment and secrets

- [ ] Set production `DATABASE_URL` using a least-privilege application user.
- [ ] Enable and validate `DATABASE_SSL=true` for a remote database; install the provider CA when required.
- [ ] Set the final HTTPS `PUBLIC_APP_URL` (no localhost or placeholder).
- [x] Add authenticated webhook delivery, timeout, HTTP response validation, token expiry/replay controls, and delivery-failure invalidation.
- [ ] Configure `PASSWORD_RESET_WEBHOOK_URL` and `PASSWORD_RESET_WEBHOOK_SECRET` in the host secret manager and send a staging reset.
- [ ] Set a verified `BUSINESS_GST_NUMBER` only if legally correct; otherwise leave it blank.
- [ ] Set and verify `UPI_ID` only when the merchant address is approved; otherwise keep UPI disabled.
- [ ] Confirm `ADMIN_EMAIL` and a unique 12+ character `ADMIN_PASSWORD` are stored only in the host secret manager.
- [ ] Keep `MYSQL_ADMIN_PASSWORD` absent from the runtime environment.
- [ ] Rotate any credentials that have ever appeared in logs, screenshots, chat, or source history.

## Security and dependencies

- [x] Resolve/reassess the TanStack/Vite/picomatch advisory chain with compatible versions.
- [x] Rerun the full `npm audit`; current result is 0 known vulnerabilities.
- [x] Add hashed source-IP/account/combination limiting for retail, B2B, and admin login.
- [x] Add application source/subject limits for reset, registration, tracking, quotation, and order endpoints.
- [ ] Add provider-level edge limits for the same endpoints in the production hosting account.
- [ ] Run authenticated access-control tests for retail, B2B, and admin actor separation.
- [ ] Verify CSP in the production preview and remove allowances that are not required.
- [ ] Add secret scanning, dependency scanning, and SAST to CI.
- [ ] Complete a non-destructive OWASP-oriented review in staging.

## Quality gates

- [x] `npx tsc --noEmit`
- [x] `npm run lint`
- [x] `npx prettier --check .`
- [x] `npm run build`
- [x] Public route sweep and 404 check
- [x] Representative nine-width responsive overflow check
- [x] Cart, PIN validation, mobile menu, protected redirect, and negative tracking checks
- [ ] Positive retail checkout/tracking integration test
- [ ] Retail and B2B authenticated end-to-end tests
- [ ] Admin end-to-end tests
- [ ] Firefox, Edge, Safari, iOS, and Android checks
- [ ] Axe/WCAG 2.2 AA automated scan and manual keyboard/screen-reader pass
- [ ] Lighthouse mobile/desktop against a deployed preview
- [ ] Load/concurrency tests for stock and quotation-number creation

## SEO and observability

- [ ] Confirm the final canonical hostname.
- [x] Generate database-backed `/sitemap.xml` and advertise it through dynamic `robots.txt`.
- [x] Add unique metadata or `noindex` controls to routes that inherited the generic title.
- [ ] Add verified Open Graph image/canonical metadata and complete Organization structured data.
- [ ] Configure application error monitoring with secret/PII redaction.
- [ ] Configure uptime, database, reset-email, order-failure, and storage alerts.
- [ ] Establish log retention and access controls.

## Release and rollback

- [ ] Deploy to a preview/staging environment first.
- [ ] Smoke-test the exact production artifact and environment variables.
- [ ] Record the release commit without rewriting Lovable-connected history.
- [ ] Document the previous known-good deployment and rollback command.
- [ ] Assign owners for application rollback, database restore, storage restore, and customer communication.
- [ ] Obtain explicit user approval before production deployment.

No production deployment has been performed by this audit.
