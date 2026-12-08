# Aaradhya Rose Nursery — SEO, AEO & GEO Implementation Report

Date: 8 December 2026  
Audit environment: local application at `http://127.0.0.1:4174`  
Reference deployment supplied for review: `https://aaradhya-nursary.vercel.app/`  
Planned production host: Hostinger; final production domain was not supplied.

## 1. Existing optimization status

### What was already working

- The application renders route content on the server, so important headings, product content and metadata are available in initial HTML.
- Most public routes already had a title, meta description and canonical link.
- Dynamic product and category routes use readable slugs.
- Product images already use product-based alternative text; decorative gallery thumbnails use empty alt text appropriately.
- A dynamic XML sitemap and `robots.txt` route existed.
- Admin, account, cart, checkout, search, wishlist and wholesale account routes already used `noindex` where appropriate.
- The site already contained visible product descriptions, care instructions, policy pages, contact details and internal navigation.

### Material gaps found

- The business entity was inconsistently named as “Aaradhya rose nursary”, “Aaradhya Rose Nursury” and “Aaradhya Rose Nursery”.
- The homepage title and description did not target the agreed search intent or wording.
- Many category pages used generic metadata and had no buying guide or answer-first content.
- Blog posts did not have `BlogPosting` or breadcrumb structured data.
- Product schema lacked brand, category, seller and canonical product URL fields.
- The XML sitemap included the `noindex` wholesale registration page, omitted useful virtual category URLs and used creation time rather than update time for products.
- The root page duplicated a hero preload already emitted by the homepage.
- Several visible statements used unverified quantities, delivery coverage, timing or guarantees.
- The final Hostinger domain is not configured, so local canonical and sitemap URLs currently use the configured development origin.

## 2. Page-wise keyword mapping

The mapping below separates intent to reduce keyword cannibalization. Keywords are used naturally; no `meta keywords` tag was added.

| Page | Primary intent | Supporting terms |
| --- | --- | --- |
| `/` | Buy plants online India; online plant nursery India | plant nursery Pune, plant nursery Talegaon, plants and gardening products |
| `/category/plants` | Buy plants online India | indoor and outdoor plants Pune, nursery-grown plants |
| `/category/indoor-plants` | Indoor plants online; indoor plants supplier Pune | home plants, office plants, balcony plants |
| `/category/outdoor-plants` | Outdoor plants nursery Pune | terrace plants, garden plants supplier Pune |
| `/category/flowering-plants` | Flower plant nursery Pune; rose nursery Pune | flowering plants for Indian gardens |
| `/category/bonsai-plants` | Bonsai plants online Pune | bonsai care and placement |
| `/category/seeds` and seed subcategories | Gardening seeds online India | flower, fruit, herb and seasonal seeds |
| `/category/pots-planters` | Pots and planters online Pune | gardening products online India |
| `/category/gardening-tools` | Gardening tools online India | gardening products for beginners |
| `/category/cocopeat-soil` | Cocopeat and potting soil Pune | soil products for home gardening |
| `/wholesale` | Wholesale plant nursery Pune | bulk plant supplier Maharashtra, wholesale plants supplier India, landscaper and corporate supply |
| `/category/wholesale-products` | Wholesale plants supplier India | bulk plant catalogue and availability |
| `/services` | Plant supply and gardening services Pune | landscaping, corporate plants and plant gifting |
| `/gifts` | Plant gifts online Pune | corporate and personal plant gifts |
| `/about` | Aaradhya Rose Nursery Talegaon Pune | nursery identity, location and customer segments |
| `/contact` | Plant nursery in Talegaon Dabhade | nursery near Talegaon, address, phone and opening hours |
| `/blogs` | Plant care and gardening guides India | home, balcony and kitchen gardening advice |
| Blog article routes | One informational question per article | indoor plants for Indian homes, summer care, kitchen gardening, balcony selection |
| `/faqs` | Plant delivery and wholesale questions | ordering, delivery availability, payment and bulk quotation |

“Near me” wording was not repeated unnaturally. Local relevance is established through the visible Talegaon address, Pune references, contact page and LocalBusiness data.

## 3. Implemented SEO improvements

- Applied the requested homepage title and meta description exactly.
- Standardized the business name to **Aaradhya Rose Nursery** across public metadata, visible content, admin branding and quotation output.
- Added unique intent-led titles and descriptions for the homepage, priority categories, wholesale, services, gifts, blogs, FAQs, contact and about pages.
- Added Open Graph and Twitter metadata to priority page templates.
- Kept one canonical URL per indexable route and used automatic URL fallbacks from route slugs.
- Added category metadata fallbacks for managed categories that do not have a hard-coded SEO mapping.
- Extended product metadata fallbacks from the live product name, description, image and slug.
- Added blog metadata fallbacks from the article title, excerpt, image and slug.
- Added crawlable category buying guidance and internal links to products, retail shopping, wholesale, about, services, contact and guide content.
- Preserved one visible H1 on tested homepage, category, product and blog routes.
- Corrected sitemap coverage:
  - added virtual shopping categories;
  - removed `/wholesale/register` because it is `noindex`;
  - added the HTML sitemap;
  - used product `updated_at` and article publication dates for `lastmod`;
  - escaped XML output and deduplicated category slugs.
- Verified that `robots.txt` references the sitemap and blocks sensitive admin/dashboard areas.
- Preserved `noindex` directives on private and low-value utility pages. These pages are not included in the XML sitemap.
- Removed the duplicate root hero preload. The homepage retains responsive mobile/desktop hero preloads.
- Replaced unverified delivery counts, fixed delivery times, wholesale slabs, unconditional replacement promises and similar claims with accurate confirmation-based wording.
- Did not add obsolete `meta keywords` tags.

## 4. Implemented AEO improvements

- Added an answer-first homepage section covering:
  - where the nursery is located;
  - whether customers can buy plants online;
  - whether bulk plant supply is available.
- Added a visible buying guide and concise purchasing questions to category pages.
- Added product-specific questions for suitable placement and bulk ordering.
- Reworked the FAQ answers so delivery, quantity, pricing, invoices and damaged-order guidance do not promise unsupported terms.
- Retained visible plant care instructions and specifications on product pages.
- Kept answers in crawlable HTML with descriptive H2/H3 headings, short paragraphs and lists.

`FAQPage` JSON-LD was intentionally not added. The FAQ content remains useful for users and answer engines, but Google limits FAQ rich-result eligibility to well-known authoritative government and health sites. Adding ineligible markup would not create a nursery FAQ rich result. Reference: [Google’s FAQ rich-result change](https://developers.google.com/search/blog/2023/08/howto-faq-changes).

## 5. Implemented GEO improvements

- Established one consistent entity name: **Aaradhya Rose Nursery**.
- Exposed factual entity attributes in visible content and structured data:
  - Talegaon, Pune, Maharashtra location;
  - published street address and postcode;
  - phone, email and opening hours;
  - establishment year already stated by the website (`2009`);
  - retail, wholesale, landscaping and business customer segments.
- Added natural-language explanations of what the nursery supplies, whom it serves and how retail and wholesale purchasing work.
- Strengthened topical relationships between products, care advice, category guides, services and wholesale pages.
- Removed or softened claims that could not be substantiated from the application or supplied business evidence.
- Preserved existing author names on visible blog content and represented them in article schema; these identities still require business verification before launch.

No ranking, featured snippet or AI citation is guaranteed.

## 6. Structured data implementation

### Sitewide entity graph

- `Organization`
- `LocalBusiness`
- `WebSite`
- Consistent `@id` references for the business and website
- Name, URL, logo, contact details, postal address, opening hours, service area and social profiles

### Product pages

Dynamic `Product` and `Offer` values are populated from the active catalogue:

- product name and description;
- absolute product image and URL;
- actual SKU;
- category and brand;
- actual INR price;
- current in-stock/out-of-stock state;
- seller reference to the business entity;
- breadcrumb trail.

`AggregateRating` is emitted only when the database reports genuine reviews. The tested product had no reviews, so rating markup was correctly absent. This follows Google’s requirement not to publish fabricated rating data. Product reference: [Google merchant listing documentation](https://developers.google.com/search/docs/appearance/structured-data/merchant-listing).

### Category and blog pages

- Category routes emit `BreadcrumbList` markup.
- Blog posts emit `BlogPosting` with headline, description, image, publication date, visible author, publisher and main entity URL.
- Blog posts also emit `BreadcrumbList` markup.

Structured data was kept on the page it describes and uses visible page values, consistent with [Google’s general structured data guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies).

## 7. Technical validation results

### Browser validation

Validated in Chromium with JavaScript enabled against localhost:

- Homepage rendered the exact requested title and description, one H1, canonical link and Organization/LocalBusiness/WebSite graph.
- Indoor Plants category rendered its unique title, description, one H1, buying guide and breadcrumb schema.
- A live product rendered Product schema with SKU `VR-1064`, price `399`, INR currency, `InStock` status and no fabricated aggregate rating.
- A live blog rendered `BlogPosting` with the correct headline and `2026-07-12` publication date.
- `/admin` redirected to `/admin/login` and rendered `noindex,nofollow`.
- Homepage was visually checked at a 390 × 844 mobile viewport.
- Browser console: **0 errors, 0 warnings** in the checked flow.

### Automated validation

- Production build: **PASS** after running outside the restricted Windows filesystem sandbox.
- Targeted ESLint for modified application files: **PASS**.
- Playwright Chromium regression suite: **8 passed**.
  - 3 new SEO/schema/indexability tests.
  - 5 existing public smoke tests.
- Sitemap endpoint: **HTTP 200**.
- Robots endpoint: **HTTP 200**.

The full repository lint command still fails on pre-existing formatting errors under `.github/modernize/.runtime/agent-hooks/guardModernizeDelegation.mjs`. The modified application files pass ESLint; the unrelated hook file was not changed.

### Core Web Vitals status

- The duplicate hero preload was removed.
- The homepage retains responsive hero image preloads.
- Below-the-fold images continue to use lazy loading in the reviewed components.
- Route code remains split by the existing build system.

Field Core Web Vitals could not be verified on localhost. Run PageSpeed Insights and review Search Console field data after the Hostinger deployment has been public long enough to collect real-user data.

## 8. Modified files

### SEO, content and entity work

- `src/data/catalog.ts`
- `src/lib/seo.ts` was audited; no change was needed because it already supports `PUBLIC_APP_URL`.
- `src/components/site/Chatbot.tsx`
- `src/components/site/HeroSlider.tsx`
- `src/routes/__root.tsx`
- `src/routes/index.tsx`
- `src/routes/about.tsx`
- `src/routes/contact.tsx`
- `src/routes/category.$slug.tsx`
- `src/routes/product.$slug.tsx`
- `src/routes/blogs.tsx`
- `src/routes/blogs_.$slug.tsx`
- `src/routes/faqs.tsx`
- `src/routes/services.tsx`
- `src/routes/gifts.tsx`
- `src/routes/wholesale.index.tsx`
- `src/routes/sitemap[.]xml.ts`
- `src/routes/sitemap.tsx`
- Public policy and utility route metadata files
- `src/routes/admin.index.tsx`
- `src/routes/wholesale.quotation.$id.tsx`
- `src/server/quotation-pdf.ts`

### Validation

- `tests/e2e/seo.spec.ts` (new)

Pre-existing user changes in audit reports, database scripts, the lockfile and `tests/e2e/button-audit.spec.ts` were preserved and were not treated as part of this SEO implementation.

## 9. Remaining recommendations and blockers

### Required before Hostinger launch

1. Supply the final production domain and set:

   ```text
   PUBLIC_APP_URL=https://your-final-domain.example
   ```

   This is required for canonical URLs, Open Graph URLs, schema IDs, robots sitemap references and XML sitemap locations. The local environment currently resolves these to its configured development origin (`http://localhost:8080`), which is expected locally but must not reach production.

2. Confirm the Hostinger deployment model. The current build reports the Nitro **Vercel preset** and produces `.vercel/output`. A Hostinger Node.js deployment may require a Node server preset/output and a start command. Verify this before DNS cutover.

3. Confirm the exact NAP data against the verified Google Business Profile:
   - business name spelling;
   - `Survey No. 42, Green Belt Road, Talegaon, Pune, Maharashtra 410507`;
   - `+91 77449 02148`;
   - published opening hours.

   The embedded Google Maps URL and social handles contain the spelling “Nursury”. External profile names/handles were not changed and should be reconciled where the platforms allow it.

4. Verify that `2009`, blog author identities and every listed service accurately represent the business. Remove any item that cannot be substantiated.

5. After deployment, run the public URL through:
   - Google Rich Results Test for product/article/breadcrumb markup;
   - Google Search Console URL Inspection;
   - PageSpeed Insights on mobile and desktop;
   - a crawl of the live hostname to detect redirects, mixed content and incorrect canonicals.

6. Submit the final `/sitemap.xml` in Google Search Console and Bing Webmaster Tools after the domain and HTTPS redirect are stable.

### Admin panel recommendation

SEO fields should be added to product, category and future blog management, but they are not required for the current metadata to function because automatic fallbacks are implemented.

Recommended optional fields:

| Content | Recommended fields | Current automatic fallback |
| --- | --- | --- |
| Product | SEO title, meta description, image alt text, social image, canonical override | product name, description, primary image and product slug |
| Category | SEO title, meta description, image alt text, social image, canonical override | mapped category title/description or category name/blurb and banner image |
| Blog | SEO title, meta description, social image, canonical override, verified author, publication/update date | article title, excerpt, image, slug, visible author and publication date |

Implementation should use nullable database columns, character guidance in the admin UI, slug uniqueness checks and a preview. Canonical override should remain an advanced field and default to the generated route URL. Blogs are currently static data rather than admin-managed, so blog administration requires a separate content-model migration.

### Recommended later improvements

- Create a dedicated, business-approved 1200 × 630 social sharing image.
- Add verified photographs of the Talegaon nursery and staff where available.
- Expand guides only where the nursery can provide first-hand, accurate advice.
- Add genuine customer reviews only after consent, moderation and eligibility checks.
- Track product availability and price consistency between page content, checkout and structured data.
- Add `dateModified` to blog schema when an actual editorial update workflow exists.

## 10. Final optimization readiness status

**Application implementation: ready for staging.**

The site now has consistent entity information, priority page metadata, crawlable answer-first content, dynamic product schema, category/blog breadcrumbs, blog schema, corrected sitemap logic, private-route index controls and automated SEO regression coverage.

**Production SEO readiness: conditional.** The final Hostinger domain, `PUBLIC_APP_URL`, Hostinger runtime output, Google Business Profile consistency and live-domain validation must be completed before the site is considered ready for indexing. Search rankings and AI citations are not guaranteed.
