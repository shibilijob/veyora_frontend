# Veyora · Phase 5 release review

**Decision — ready for an isolated staging rehearsal. Hold the public cutover.** The local checks below cannot establish that the deployed origins share sessions, that the existing Atlas user has the necessary privileges, or that production visitors see the same performance. Nothing was committed, pushed or deployed. No DNS, hosting, real environment values, live records, live indexes or Cloudinary objects were changed.

## 1. Status of the five phases

| Phase | Local status and evidence |
| --- | --- |
| 1 · Security hardening | Previously implemented. Rechecked roles, blocked sessions, proxy and origin handling, rate limits, config and cache control. |
| 2 · Checkout and inventory | Previously implemented. Rechecked transactional stock, replay, rollback, cancellation, guest recovery, customer confirmation and COD. |
| 3 · App Router | Previously implemented. Shared storefront shell, scoped customer loading boundaries and dedicated admin routes retained. Verified direct loads, navigation and missing routes. |
| 4 · Performance | Previously implemented. Kept scoped store, lazy dialogs, server components, request-scoped metadata reads, anonymous catalog fetches and selective client hydration. Measurements below use the [Phase 4 report](phase-3-4.md). |
| 5 · Final review | Implemented locally. Manual release preparation only. No hosted acceptance or field measurements. |

The standalone original post-migration audit was unavailable. This review uses the supplied requirements, current working files, regression suites and Phase 3–4 report. The original severity rankings, any unstated items, exact per-finding acceptance thresholds and original deployment or performance snapshots beyond that evidence cannot be independently verified.

## 2. SEO and public routes

- `src/lib/metadata.js` centralizes canonical, title, description, Open Graph and Twitter card fields. The homepage names the principal collections. Descriptions are normalized and limited to 170 characters. Social images use absolute HTTP(S) URLs, an alt description and a local brand fallback for missing images. That fallback never becomes a claimed product photograph in JSON-LD.
- `src/lib/seo.jsx` ties the homepage Organization, publisher and offer seller together. Breadcrumbs on the shop, category, product and informational pages end at the canonical URL. Product data uses the same request-scoped result and normalizer as the visible page. The INR offer uses the effective catalog price and current stock, with no fabricated SKU, brand, images, ratings or reviews. Inline JSON escapes angle bracket openings. The product detail render and metadata share a read. No inventory or authenticated content was put into a persistent cache. See [Google product guidance](https://developers.google.com/search/docs/appearance/structured-data/product-snippet).
- Server response tests inspect canonical and OG URL equality, descriptions, social cards and parsed JSON-LD on `/`, `/shop`, `/about`, `/contact`, `/privacy`, `/terms`, `/shipping-returns`, and fixture category and product pages. The product switched from ₹100 in stock to a discounted ₹80 out of stock between requests. An image-free record emitted no product image. The fixture was restored before browser checkout.
- `src/app/sitemap.js` lists the seven static public locations and active catalog URLs, deduplicates, uses the detail route slug rules and reads products in stable ID order in batches of 100. The public catalog is requested afresh. Catalog outages and rapidly changing data remain risks for a large dynamic sitemap. A multi-batch live crawl and externally accessible social previews still need validation.
- `src/app/robots.js` publishes the configured sitemap and lets crawlers see page directives. Login, registration, recovery, account, admin and its four sections, wishlist, cart, checkout, confirmation, orders and search are excluded from the sitemap and carry noindex. Access control lives in Express. [Google requires crawl access to observe noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing).
- Campaign, search, sort and incidental page parameters do not create indexable copies. Search has its own noindex page. The existing shop uses interactive pagination with no independently rendered page-number route. Discovery of later products therefore relies on the sitemap and product links. If numbered pages ever become distinct server URLs, use [crawlable links and self-canonicals](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading). No URL scheme changed.
- Unknown page, admin child, product and category requests return HTTP 404. The smoke harness checks status without following redirects. No search engine has been asked to crawl, validate or index this work.

## 3. Performance results

### What changed

The hero previously waited for client motion initialization for its entrances. `HeroSection.jsx` now renders those elements as native tags. Its CSS module reproduces the entrance offsets, delay sequence, durations and cubic-bezier curve at paint, with a reduced-motion override. `HeroMotion.jsx` keeps the ongoing floating bag motion in Framer Motion. The bag is preloaded with a responsive size hint and high priority. No typography, copy, controls, route or commerce behavior was redesigned.

Updated responsive sizes for the logo, category hero, product cards, gallery, thumbnails and story image. Prioritized above-fold listing images and detail media, retaining lazy loading for later cards, thumbnails and below-fold sections. The Next optimizer still permits only the configured Cloudinary image upload path without query strings and the specific editorial URL. Legacy media uses the browser fallback. No extra Cloudinary transformations, lower-quality source files, uploads or deletes were introduced. The lab serves real local image bytes through that fallback. It cannot predict Cloudinary cache hits, optimizer cost, actual CDN transfer sizes or fidelity of every legacy image.

Reserved initial vertical space during the admin access check to reduce footer movement. Private data is still fetched only after session checks. The CSS hero avoids several hydrated wrappers. Memoized product cards, narrow store subscriptions, abortable filters, request-local page/metadata reads and code-split admin dialogs remain in place. Shared code still includes authentication, motion, shell and state infrastructure. The anonymous and admin category reads represent different access levels. Do not coalesce inactive admin records into the public cache. Some admin loads still hydrate cart and wishlist for the shared header. Further deferral would need review of badge freshness and guest synchronization.

### Same one-product fixture as Phase 4

Three fresh headless Chrome contexts per route per pass, 1366 × 768, anonymous, production Next server on loopback, one image-free product. These are medians sampled 2.1 seconds after load. Each cell lists **Phase 4 → Phase 5 first pass → Phase 5 repeat**. The admin row measures the signed-out gate. Timing samples include local load variability.

| Route | JS gzip B | GETs | FCP ms | LCP ms |
| --- | --- | --- | --- | --- |
| / | 229403 → 229719 → 229719 | 4 → 4 → 4 | 364 → 328 → 316 | 1764 → 1528 → 1464 |
| /shop | 231706 → 232064 → 232064 | 3 → 3 → 3 | 172 → 280 → 460 | 1048 → 1248 → 1540 |
| /product/fixture | 229805 → 230182 → 230182 | 4 → 4 → 4 | 184 → 244 → 364 | 1084 → 1376 → 1556 |
| /about | 226928 → 227218 → 227218 | 1 → 1 → 1 | 132 → 240 → 344 | 132 → 240 → 344 |
| /admin | 269586 → 270074 → 270074 | 2 → 2 → 2 | 132 → 1936 → 356 | 232 → 2104 → 756 |

Shared modern JS measured **226,928 → 227,218 → 227,218 gzip bytes**. This is a 290-byte increase (0.13%) from Phase 4, still 27,702 bytes below the earlier 254,920-byte starting point. API read counts were unchanged. The home page's two product queries select different sets (featured and newest). No shared price or stock cache was introduced.

Homepage FCP improved from 364 to 328 and 316 ms. Neither pass reproduced the earlier 268 ms. LCP improved from 1,764 to 1,528 and 1,464 ms. Shop, product, about and signed-out admin paints were slower than the recorded Phase 4 medians. In particular, the first signed-out admin sample set had median TTFB 1,759 ms compared with 42 ms on repeat. Its CLS was 0.0489 in both passes as the short signed-out prompt replaced the access check. These differences warrant a repeat under controlled load. They do not isolate the original FCP regression to one component or establish a site-wide speedup.

### Image-rich catalog and signed-in admin

Twelve local products, mixed stock, one discounted gallery and three reused local images. Chrome desktop at 1366 × 768 and simulated touch mobile at 390 × 844 with DPR 2. Each row is the median of three fresh contexts. The admin user was registered and promoted solely in the disposable database. The test required the active navigation marker. All times are in ms. Shared gzip bytes across these seven routes were 227,218 desktop and 225,365 mobile. The products page has fixture inventory, while the orders benchmark starts with an empty orders collection. This is a navigation benchmark, not a test of large tables.

| Profile | Path | TTFB | DCL | FCP | LCP | CLS | Long-task excess ms | JS gzip B | GETs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| desktop | / | 73 | 421 | 512 | 1696 | 0 | 0 | 229719 | 4 |
| desktop | /shop | 101 | 331 | 344 | 1244 | 0 | 0 | 232064 | 3 |
| desktop | /product/fixture | 73 | 251 | 308 | 1340 | 0 | 0 | 230182 | 3 |
| desktop | /admin/products | 40 | 307 | 256 | 556 | 0.0002 | 0 | 266228 | 6 |
| desktop | /admin/categories | 26 | 143 | 260 | 984 | 0.0002 | 16 | 271600 | 5 |
| desktop | /admin/users | 22 | 257 | 260 | 688 | 0.0002 | 0 | 269405 | 5 |
| desktop | /admin/orders | 21 | 337 | 228 | 584 | 0.0002 | 0 | 268741 | 5 |
| mobile | / | 53 | 208 | 312 | 1496 | 0 | 0 | 227866 | 4 |
| mobile | /shop | 67 | 162 | 292 | 1192 | 0 | 0 | 230211 | 3 |
| mobile | /product/fixture | 51 | 261 | 272 | 680 | 0 | 0 | 228329 | 3 |
| mobile | /admin/products | 28 | 133 | 272 | 604 | 0 | 0 | 264375 | 5 |
| mobile | /admin/categories | 24 | 153 | 284 | 584 | 0 | 3 | 263923 | 4 |
| mobile | /admin/users | 24 | 217 | 240 | 520 | 0 | 0 | 261728 | 4 |
| mobile | /admin/orders | 23 | 140 | 268 | 552 | 0 | 0 | 262917 | 5 |

TTFB measures time to response start. DCL is DOMContentLoaded end. JS bytes sum gzip-compressed unique modern external script files excluding nomodule, CSS, serialized server data, HTML and images. GETs include server and browser reads through Express during observation. Shared JS is the intersection of sampled script URLs. The long-task column sums time over 50 ms for tasks starting after FCP in this limited window. It is a diagnostic proxy only. See [Lighthouse TBT](https://developer.chrome.com/docs/lighthouse/performance/lighthouse-total-blocking-time/) for the distinct lab metric below.

In an earlier same-image pass before the final CSS adjustments, mobile home FCP/LCP was 444/1,696 ms, shop 320/1,156 ms and product 264/1,248 ms. Desktop admin orders CLS was 0.1285. Final admin orders CLS was 0.0002 on desktop. Some admin reads vary with footer visibility and session completion. The product page can avoid fetching footer categories within this window when related products extend the page.

### Lighthouse 12.8.2

One performance and SEO run per URL per device profile in each round. These use desktop configuration and the default simulated mobile profile. All values below are local. Rounds A and B used the image fixture. A was an intermediate Phase 5 build before the CSS entrance change. No Phase 4 Lighthouse baseline exists. Scores are out of 100 and times are ms except CLS.

| Round | Route | Profile | Perf | SEO | FCP | LCP | CLS | TBT | Speed index | Interactive |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | / | desktop | 91 | 100 | 355 | 1470 | 0 | 156 | 1164 | 1474 |
| A | / | mobile | 50 | 100 | 1023 | 6696 | 0 | 1784 | 2513 | 6948 |
| A | /product/fixture | desktop | 98 | 100 | 291 | 1064 | 0 | 1 | 453 | 1078 |
| A | /product/fixture | mobile | 83 | 100 | 957 | 4567 | 0 | 100 | 1148 | 4620 |
| B | / | desktop | 99 | 100 | 314 | 986 | 0 | 18 | 536 | 1023 |
| B | / | mobile | 73 | 100 | 1086 | 5186 | 0 | 319 | 1306 | 5325 |
| B | /product/fixture | desktop | 98 | 100 | 271 | 1052 | 0 | 6 | 396 | 1065 |
| B | /product/fixture | mobile | 79 | 100 | 932 | 4799 | 0 | 203 | 1244 | 4851 |

The final homepage scored 99 desktop and 73 mobile. Simulated mobile TBT was 319 ms versus 1,784 ms in the intermediate run, and LCP was 5.19 s versus 6.70 s. The product mobile score fell from 83 to 79 and LCP rose from 4.57 to 4.80 s. The two mobile results merit follow-up on staging. All four final SEO scores were 100. The audits do not cover private pages, full catalog depth or hosted image availability.

These samples do not establish causation or production Core Web Vitals. Local CPU contention, cold starts, simulated throttling, cache state, the finite LCP observation window, blocked external media and the number of images can move the results. No real-user INP, CDN distribution, field LCP/CLS or production percentile was captured. Avoid suppressing animations or changing image quality to optimize a single synthetic score.

## 4. Security verification

| Control | Verified locally | Residual check |
| --- | --- | --- |
| Better Auth | `backend/src/config/auth.js` keeps role and blocked status server-owned. Express only mounts native GET get-session and POST sign-out before body parsing. Custom registration, sign-in and logout retain explicit handlers. Role escalation, unused native signup/login/profile mutations, blocked accounts and expired sessions were regression-tested. | Confirm actual response headers on both hosted origins, session refresh after idle, multi-tab account changes and logout through the real proxy. |
| Authorization | Express auth middleware checks session, blocked status and role. Inactive listings require admin, hidden detail is 404. Orders use owner or admin authorization. The frontend shell can be requested without a session but contains no customer data. | Keep admin and customer calls uncached at every intermediary. An active product remains independently active if its category is hidden. Hidden category details are suppressed. |
| Cross-origin writes | `requestSecurity.js` rejects missing, null or foreign origins on mutations and foreign origins on reads. Credentialed CORS allows exact client and auth origins. Tests sent distinct HTTPS Origin values and exercised preflight with content type and Idempotency-Key. This is origin validation, without a separate CSRF token. | Do not broadly trust preview hosts or proxy-injected Origin. A compromised allowlisted origin can still act as the user. Verify actual credentialed preflight, including uploads. |
| Cookies | Production-mode header tests over local HTTP with synthetic HTTPS configuration checked Secure, HttpOnly, SameSite=None and session lookup using a manually returned cookie. The normal browser runs use loopback HTTP with development cookies. Better Auth consumes request headers directly. | A store custom domain and an onrender.com API are cross-site. Even correct [Better Auth cookies](https://better-auth.com/docs/concepts/cookies) can be restricted by [browser third-party cookie policy](https://developer.mozilla.org/en-US/docs/Web/Privacy/Guides/Third-party_cookies). Test default and restricted modes, including real Safari. Prefer an already available same-site HTTPS API hostname if supported. Any hostname or DNS work requires a separate decision. |
| Rate limits | Mongo-backed 15-minute windows apply to register (20/IP, 5/email) and login (60/IP, 10/email). Tests exercised 429 and changing forwarded addresses with proxy trust disabled. Bucket IDs use hashes. Treat them as pseudonymous. | Verify all ingress paths and the last trusted proxy's header handling before setting a hop count. Zero behind a proxy can group all clients. Excess trust permits misleading attribution. Follow [Express proxy guidance](https://expressjs.com/en/guide/behind-proxies.html). |
| API caching and errors | Private, cookie-bearing and inactive-data requests use private, no-store. Anonymous storefront reads use no-store on server and browser. Validation, body parser, upload provider, startup and 5xx diagnostics were tightened. Production Better Auth logging emits a generic error. Express identification header disabled. A malformed-body sentinel did not appear in the response. | Review hosting access logs, traces, request query strings, vendor logging and retention separately. Never log cookies, authorization headers, request bodies, payment details, query strings with PII or connection strings. Redaction limits diagnosis. Use status counts, route templates and time windows. |

The minimal health endpoint returns a generic success message. It indicates liveness after startup. Dependency health and transaction availability require separate checks. Anonymous catalog reads, customer auth actions and the two required native endpoints remain intentional. No auth provider, gateway or new public production route was added. This was an application review and functional verification, with penetration testing and a full dependency advisory review outside the scope.

## 5. Database and order readiness

- `backend/src/config/db.js` connects the two process-wide clients (Mongoose and the Better Auth MongoClient), waits for production transaction topology checks, the limiter TTL index, registered model initialization and explicit order index creation before the server listens. The test fixture uses the same initializer. No index deletion or schema migration was added. A missing permission, conflicting index, duplicate legacy value or unsupported topology can now hold startup. Resolve the cause before exposing traffic.
- The two clients retain driver/URI pooling settings. Size pools against the Atlas tier across both clients, all servers, instances and rolling-deploy overlap. Monitor checkout waits, connections, selection timeouts and cold starts before tuning. The [Node driver pool guide](https://www.mongodb.com/docs/drivers/node/current/connect/connection-options/connection-pools/) describes per-server pools and monitoring connections. No additional pool or arbitrary connection cap was introduced.
- `src/config/transactions.js` checks a writable primary and logical sessions, with replica set wire version ≥7 or mongos ≥8. The same check runs before each transaction. The helper uses primary reads, snapshot read concern and majority writes with driver retries. Local single-node replica tests exercised commits, rollback and contention. Standalone MongoDB is refused. No live Atlas connection, production index inspection or Atlas transaction was performed in Phase 5. A historical topology observation cannot establish current access or privileges.
- `src/modules/order/checkout.js` and `order.service.js` validate shipping, positive integral quantities, COD, reviewed line IDs and quantities, current active products, prices, rounded 5% tax and ₹99 shipping below ₹2,999. A changed total requires another confirmation. Stock must cover the decrement on each write. Order save and cart clearing commit together. User-scoped keys and a request fingerprint enforce replay safety. The browser exercise changed ₹100 to ₹200 and confirmed ₹309 only after a second action. Empty image arrays remained usable.
- Customer and admin cancellation use one transaction and a shared transition graph. Processing can advance to confirmed, then shipped, then delivered. Cancellation is allowed only from processing or confirmed. Repeating a state does not repeat its effects. Failure to restore any item rolls the whole transition back. Race, partial failure and duplicate tests cover these paths. COD completion is recorded at delivery.
- Guest merge receipts use a stable account/merge fingerprint as unique `_id` in `guest_merges`, with a payload hash, adjustment marker and time. Keep them indefinitely under the existing replay contract. Monitor growth, restrict access and include receipts in consistency reviews and backups. A TTL, deletion or archive omitted from lookups can reapply old guest changes. Retention changes require a separately approved replay bound or durable lookup-equivalent record.

### Read-only historical inventory reconciliation plan

1. Use a read-only role on a consistent reporting snapshot. Record its cutoff, the migration boundary, any concurrent writes and the last trusted physical count per product. Exclude addresses, session identifiers and customer details. Do not run the application initializer for this inspection because it creates missing indexes.
2. Group order lines by product ID, order ID, quantity, creation period, status and cancellation time. Identify missing references, non-integral quantities, impossible timestamps, negative stock, conflicting keys and orders spanning the cutover. Treat SKU as supporting evidence only.
3. Reconstruct expected units from the trusted opening balance plus documented receipts, returns and signed adjustments, less evidenced deductions, plus evidenced reversals once. Compare with snapshot stock and warehouse counts. Separate previously cancelled orders, open legacy orders and post-cutover transactions. Current status alone cannot establish whether a historical decrement or reversal happened.
4. Deliver a discrepancy list with evidence, uncertainty and owner. Escalate uncertain open legacy orders before cancellation. Do not automatically restore, replay, backfill or change statuses. Any corrective write needs a separate approved plan, a recoverable snapshot, concurrency controls and a second reconciliation.

## 6. Cleanup, dependencies and secret checks

- Removed `backend/src/utils/jwt.js` after checking for imports, consumers and executable lines. It contained commented legacy code only. Removed direct `jsonwebtoken` and `cookie-parser` dependencies from the backend manifest and lockfile. Neither package has an entry in the resulting lock. No code reads Express parsed cookies. Better Auth still processes headers, and the upstream library named `set-cookie-parser` is distinct. Both manifests matched their direct lockfile entries. The local uninstall updated the lock and manifest only. Old installed copies can persist until a clean install. No frontend dependency changed and no runtime or test dependency was added to the manifests.
- Removed a second unused credentialed Axios instance and its barrel export. Public catalog calls already use anonymous fetch. Keep the separate server helper for Next-specific cache, error and 404 handling, browser cancellation, and the credentialed account client with identity guards. Compatibility exports and legacy creative assets were retained where deleting them would risk earlier local work. Backend package entry now points at the existing server.
- No active React Router or Vite usage found in application code or tests. Existing Next route groups, layouts, slug boundaries and private route metadata remain. Both ignore files protect local environment files, credentials, coverage, reports and temporary outputs. Generated `.next`, legacy `dist`, test tools under `node_modules` and real env files stay local. Ignore rules do not untrack files or remove anything from remote history.
- Environment examples contain no usable credentials. The old backend example secret is explicitly rejected in production. Next production validation blocks common secret-bearing `NEXT_PUBLIC_*` names including database URIs, API credentials and tokens. Only the two public service endpoints are needed in the browser. Variable-name filtering and local exact-match scans cannot detect arbitrary encodings or past exposure.
- Optional lab tooling used the existing Playwright Core plus local Firefox and WebKit downloads, system Chrome, and Lighthouse 12.8.2 with its launcher under ignored `backend/node_modules/.phase5-tools`. A clean install removes these local test resources. No storage API was used.

A local exact-value scan compared five credential values from backend configuration without printing their contents. It covered 142 frontend project files, 48 backend project files, 46 built static assets and 90 generated HTML, RSC and response artifacts. There were zero matching files and zero matches for the selected private-key, embedded database or Cloudinary credential and token patterns. Real environment files, dependency trees, ignored legacy builds and Git history were excluded. This is a bounded check. It does not prove the absence of other secrets.

## 7. Verification and repeatability

Local environment used Node 22.20.0, npm 10.9.3, Next 16.5.3, Windows, Playwright Core 1.66.1 and isolated MongoDB processes. Each integration run starts a new temporary mongod on loopback, verifies its data directory, replaces the application URI and auth settings, clears upload credentials and removes its own temporary database after testing. Browser test initials and emails are synthetic. No live product, order or customer IDs were used.

| Check | Observed result |
| --- | --- |
| Frontend Oxlint | `npm run lint` passed. |
| Frontend Node tests | `npm test` passed 13/13. Catalog query and pricing contracts, guest recovery, checkout intent, session failures, expiry, identity switches and environment validation. |
| Backend Oxlint | Passed via the frontend's installed Oxlint executable on backend `src tests`. The backend has no separate npm lint script. |
| Backend Node tests | `npm test` passed 20/20, including parent tests. Real disposable replica set and standalone refusal, production-style headers, counter, startup and index checks. |
| HTTP smoke | 2/2 tests in each browser harness, against separately built Next servers. Public route discovery/metadata and private exclusions. |
| Chrome 159.0.8154.113 | Passed production-mode browser walkthrough, 75.7 s including build and fixtures. |
| Firefox 162.0.1 | Passed same walkthrough, 72.7 s including build and fixtures. |
| Playwright WebKit 27.2 | Passed same walkthrough, 51.0 s including build and fixtures. Engine coverage does not establish Safari device or privacy-policy compatibility. |
| HTTPS-configured build | Passed independently with 24/24 static generation steps. Static canonical and OG links on five content pages, robots sitemap origin and compiled browser API base matched the supplied build environment. The test used the historical sample origins https://veyora-frontend.vercel.app and https://veyora-backend-1jn0.onrender.com with /api for the API base. This was a configuration check only. The actual custom domain was not inferred or verified. |

The walkthrough covers a loaded and floating bag hero, entrance duration and delay, footer categories, newsletter feedback, mobile drawer and horizontal viewport fit at 390 × 844, desktop catalog search/sort, client loading, injected 503 plus retry, query history, wishlist and bag across navigations, registration, guest transfer, COD price reconfirmation, customer denial, test-only promotion, admin navigation, forms, inventory filtering, logout failure and retry, explicit login, stored wishlist and forced session expiry. No unexpected page errors or detected hydration errors occurred in normal flows. The final deliberate server catalog outage produces an **expected** Next `Catalog unavailable (500)` log. Each browser observed the application error boundary and successfully reloaded the collection after the mock was restored. Tests do not establish pixel-for-pixel parity, every animation frame, a physical phone, screen-reader behavior or production CDN delivery.

### Reproduction in a local test checkout

Install locked dependencies in both repositories. Use a local mongod binary and system Chrome, and leave ports 5188 and 5199 free. Set `MONGOD_BINARY` if the default Windows MongoDB 8.2 location or PATH is unsuitable. Run one browser suite at a time. It overwrites the local Next build with loopback configuration. It does not use a hosted database.

```powershell
# From the frontend directory
npm run lint
npm test

Set-Location ../backend
../frontend/node_modules/.bin/oxlint.cmd src tests
npm test
npm run test:storefront

# Optional isolated browser and Lighthouse tools
$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path (Get-Location).Path 'node_modules/.phase5-browsers'
node node_modules/playwright-core/cli.js install firefox webkit
npm install --prefix ./node_modules/.phase5-tools lighthouse@12.8.2 --no-audit --no-fund --ignore-scripts
$env:TEST_BROWSER = 'firefox'
npm run test:storefront
$env:TEST_BROWSER = 'webkit'
npm run test:storefront
$env:TEST_BROWSER = 'chrome'
$env:PROFILE_STORE = '1'
npm run test:storefront
Remove-Item Env:PROFILE_STORE
$env:STORE_LAB = 'images'
npm run test:storefront
$env:STORE_LAB = 'lighthouse'
npm run test:storefront
Remove-Item Env:STORE_LAB
Remove-Item Env:TEST_BROWSER
Remove-Item Env:PLAYWRIGHT_BROWSERS_PATH
Set-Location ../frontend
# Use the intended HTTPS settings for this separate local build
npm run build
```

The separate `npm run test:smoke` command executes the same HTTP assertions against an already running local production server with an active category and product. Set TEST_URL and SITE_URL to the isolated test origin and check that the server was built for it. Do not use these instructions for customer traffic.

## 8. Manual release guide for the owner

**Documentation only.** None of these Git, deployment, hosting or database operations was performed. The existing Vercel project, Render API service, Atlas database, Cloudinary account, GitHub connections, production branch selections, domain registrations, DNS and certificates can remain in place if their current settings pass the checks. Record both current deployment IDs, commit IDs, dashboard overrides, rewrites, environment key inventories and secure recovery references before changes. Check automatic deployment triggers before any push. A linked branch push can release code immediately.

### A. Vercel project settings

Use the existing project’s build settings and [Next.js integration](https://vercel.com/docs/frameworks/full-stack/nextjs). Verify the connected frontend repository and production branch.

| Setting | Target value |
| --- | --- |
| Root directory | Repository root `./` for the separate frontend repository. Only use `frontend` if the connected repository actually contains both directories. The selected root must contain the frontend lockfile and next.config.mjs. |
| Framework Preset | Next.js |
| Node.js | 22.x, using the provider's supported patched release. Local tests used 22.20.0. Confirm the [available runtimes](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions). |
| Install Command | `npm ci` with dev dependencies available for the build. Do not use an old custom install that skips build tooling. |
| Build Command | `npm run build` (runs `next build`), or the matching Next.js default. |
| Output Directory | Disable the custom override. Remove `dist` or `build`. Let the Next.js preset manage server functions and static output. Do not force a static export or manually select .next. |
| Development Command | Framework default or `npm run dev` if an override is required. No production start command on Vercel. |
| Routing and caching | Remove the SPA catch-all rewrite to /index.html, legacy Vite commands and static-only cache rules. Preserve unrelated redirects and the existing primary custom domain. Verify alternate hosts redirect to the chosen HTTPS primary. Keep /_next/image, /_next/static, sitemap and native 404 handling intact. |

See [Vercel build configuration](https://vercel.com/docs/builds/configure-a-build). Rebuild after changing environment values. Use fresh build caches for the first framework switch. Check production and preview scopes separately. Do not give arbitrary previews access to production sessions or databases. Keep staging access-controlled so test URLs cannot be indexed.

### B. Environment matrix

Substitute the actual verified origins. The domains below are examples. Do not paste placeholder secrets or guess the public canonical hostname.

| Host | Name | Value or action |
| --- | --- | --- |
| Vercel | `SITE_URL` | Required canonical public origin, e.g. `https://shop.example.com`. No path, query, credentials or fragment. |
| Vercel | `NEXT_PUBLIC_API_URL` | Required browser API URL including `/api`, e.g. `https://api.example.com/api`. |
| Vercel | `NEXT_PUBLIC_AUTH_URL` | Required matching backend origin, e.g. `https://api.example.com`. No `/api` or auth path. |
| Vercel | `CATALOG_API_URL` | Optional server-only HTTPS API base ending in `/api`. Omit to reuse the public API base. Must serve the same catalog. |
| Vercel | Retired variables | Replace `VITE_API_URL` and `VITE_AUTH_URL` with the two NEXT_PUBLIC names above. Remove their old environment-specific copies only after recording rollback values and checking other consumers. No VITE_* key is read by the new app. |
| Render | `NODE_ENV`, `NODE_VERSION` | Set production. Select a compatible patched Node 22 runtime. NODE_VERSION is a hosting setting if a pin is needed. See [Render's Node version documentation](https://render.com/docs/node-version). |
| Render | `PORT` | Keep the platform-supplied port. `5000` is the local fallback. |
| Render | `CLIENT_URL` | Exact comma-separated trusted storefront HTTPS origins, e.g. `https://shop.example.com`. Include another origin only when it directly serves the frontend and is trusted. No paths or wildcards. |
| Render | `BETTER_AUTH_URL` | API's public HTTPS origin, identical to NEXT_PUBLIC_AUTH_URL. |
| Render | `BETTER_AUTH_SECRET` | Keep the existing high-entropy secret if strong and uncompromised. Use at least 32 random characters. A necessary rotation can invalidate sessions and must be coordinated. |
| Render | `MONGO_URI` | Secret Atlas URI including the intended application database and approved connection options. Confirm network access for the service, TLS and user privileges. |
| Render | `TRUST_PROXY_HOPS` | Default `0` for direct traffic. Only choose `1` if every request crosses exactly one trusted forwarding hop. Use the verified count for a different fixed chain. Do not enable trust for unverified or variable paths. |
| Render | Cloudinary | Keep the existing secure `CLOUDINARY_URL` **or** all of `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`. Use one method. Required to preserve uploads. A completely absent configuration allows reads but disables uploads. |

Backend aliases MONGO_URI_LOCAL and CLIENT_URL_cloud are unused by this runtime. Do not rely on them to select production settings. Keep real credentials exclusively in backend secrets. Do not mirror the Render environment to Vercel. Keep `VEYORA_LOCAL_TEST`, `TEST_URL`, `TEST_BROWSER`, `PLAYWRIGHT_BROWSERS_PATH`, `PROFILE_STORE`, `STORE_LAB` and `MONGOD_BINARY` out of deployed environments. The existing example API host in the README is `veyora-backend-1jn0.onrender.com`. Confirm the actual deployed service origin and canonical domain before relying on it.

### C. Render and Atlas prerequisites

Use the existing [Render Node web service](https://render.com/docs/web-services) with backend repository root `./` (or `backend` only for a combined repository), build `npm ci`, start `npm start` and health path `/api/health`. Keep existing region, plan and service origin if they meet availability and latency needs. Accept the platform's PORT. Do not start against production for a test. The initializer can create missing indexes.

Check a recent backup and a tested recovery path. Inspect topology, role grants, collection names, index definitions and conflicting data with read-only tools first. Verify the [transaction prerequisites](https://www.mongodb.com/docs/manual/core/transactions-production-consideration/) for a writable replica set or transaction-capable sharded cluster with sessions. The application user needs reads and writes on the application database, session-backed transactions with majority writes, and the createCollection, createIndex and listIndexes capabilities used by initialization. Review [MongoDB role privileges](https://www.mongodb.com/docs/manual/reference/built-in-roles/) against the actual Atlas role. A scoped database readWrite role is a starting point. No cluster administration privilege is required by normal order processing. Prove this with a staging commit and abort using equivalent grants.

| Collection | Expected index characteristics |
| --- | --- |
| orders | user ascending, user ascending with createdAt descending, unique (user, idempotencyKey) with partial filter on string idempotencyKey. Historical keyless records are outside that filter. |
| auth_limits | expiresAt ascending TTL, expireAfterSeconds 0. The fixed-window key also changes at reset. |
| carts, wishlists | Unique user per collection. |
| categories | Unique name and slug. |
| products | Unique slug and sku, category lookup. Check missing or duplicate legacy SKUs before initialization. |
| guest_merges | Default unique _id only for receipts. No expiry. |
| Better Auth | Preserve provider-managed data and indexes. Check email identity uniqueness, account lookups, session token and userId lookups and expiry behavior against the installed adapter and existing collections. No provider index changes were made. |

Compare key order, uniqueness, partial filters and TTL values, not just names. If data conflicts or permissions are missing, hold the rollout for a separately approved remediation. Never drop indexes or run an automatic destructive synchronization to get startup to pass.

### D. Owner-only Git preparation

There are separate working directories. Run the review independently from each repository root. Confirm the destinations in your local terminal, keep remote URLs and diffs private, and review all existing staged work. If unrelated changes are already staged, pause and isolate the release with their owner's agreement. Never discard, reset or include them implicitly. Disable or coordinate any automatic release associated with a push first.

```sh
git status --short --branch
git branch --show-current
git remote -v
git diff --stat
git diff --cached --stat
git ls-files -- '.env*' '*.pem' '*.key' '*.p12' '*.pfx' '*.har'
git diff --check
git diff --cached --check
```

Only the credential-free example should be tracked among environment files. For any previously tracked .env deletion confirm it is part of the intended change. If a credential was ever committed, handle rotation and history separately. Review new files and deletions across **all five phases**, including the Next routes, lockfiles, public assets, licenses and tests. The Phase 5 manifest below covers only this phase. Use explicit path lists for reviewed new, renamed and deleted files. The following placeholders are intentionally non-executable until replaced.

```sh
git add -p
git add -- <reviewed-path-1> <reviewed-path-2>
git diff --cached --name-status
git diff --cached --check
git diff --cached
git status --short --branch
git commit -m "<reviewed message for this repository>"
git push --dry-run origin HEAD:refs/heads/<confirmed-existing-branch>
git push origin HEAD:refs/heads/<confirmed-existing-branch>
```

Before committing, confirm the complete staged diff contains no private files, test outputs or unrelated changes. Confirm the intended existing remote branch, upstream state and release window before the real push. Stop on divergence or a non-fast-forward rejection. Record both commit IDs. No force push, reset or automatic production promotion is needed.

### E. Deployment order and acceptance checks

1. Rehearse the backend and frontend together on restricted staging with isolated data, separate secrets and stable HTTPS origins. Check the actual proxy chain, authenticated no-store headers, Atlas topology and grants. Verify the egress allowlist. Protect the staging storefront from indexing. Do not point test automation at production.
2. Run clean installs, lint, tests and production build in a clean release checkout. Make sure the selected production environment will use the final URLs at build time. Validate current Cloudinary delivery via existing read-only URLs in staging, including image widths, crop, orientation, caching, redirects, metadata images and an image-free product. The optimizer is scoped to the configured account's upload path plus one editorial image. Do not broaden it to arbitrary user input.
3. Coordinate a maintenance window or equivalent hold on order submissions and guest synchronization. Drain in-flight work. The old browser and new backend can disagree on reviewed lines, expectedTotal, Idempotency-Key and mergeId. Never relax validation as a compatibility fallback. Preserve pending keys and check order history before retrying uncertain purchases.
4. Deploy the reviewed backend first in the controlled window and wait for [Render deployment](https://render.com/docs/deploys) health, successful startup and index checks. Deploy the paired Next build immediately afterward, verify the primary domain serves it, and refresh stale client sessions before resuming checkout. Do not release one side to mixed traffic without a compatibility plan.
5. Use the checks below before reopening writes. Monitor authentication failures, 429s, inventory conflicts, 5xx, cold-start latency, image failures and pool usage through the first traffic cycle. Keep both previous deployment IDs and the release owner available.

| Check | Acceptance evidence |
| --- | --- |
| Public routes | Root, shop, category, product, policies and assets load on direct visits and refresh. Missing slug and unknown path return actual 404. No legacy index.html rewrite. |
| Discovery | Check source for the correct canonical origin, share preview, real offer and availability. Verify sitemap and robots, no private URLs and visible noindex. Validate representative public URLs with Rich Results Test and URL Inspection. Submit only the canonical sitemap after approval. |
| Authentication | Test real Chrome, Firefox and Safari/WebKit with default and restricted cross-site cookies. Inspect preflight, cookie storage, native session read, expiration, retry after logout failure, revocation and absence of cross-account data. Confirm customer denial and admin access on staging. |
| Checkout and inventory | On isolated staging only, verify guest retry and persistence, discount change, explicit second confirmation, COD, two buyers for one unit, duplicate submission, rollback, customer and admin cancellations and one restoration. Review failure recovery on stale tabs. Never run these write tests on live orders. |
| UI and performance | Check desktop and phone layout, local fonts, entrance motion, floating bag, scroll reveals, reduced motion, filters, gallery and admin dialogs. Collect production field LCP, INP and CLS at the 75th percentile separately by device once sufficient traffic exists. Monitor API/cache timing, image optimization errors and CDN budgets. |
| Production safety | Limit immediate production checks to authorized non-mutating inspection and normal monitored traffic. Keep dashboards, secrets, credentials and private customer data out of screenshots, test artifacts and logs. |

### F. Rollback

Pause new submissions, record timestamps and affected versions, preserve idempotency keys and capture sanitized failure counts. For a frontend-only failure with a compatible API, use [Vercel Instant Rollback](https://vercel.com/docs/instant-rollback) to a known compatible build. For a paired rollback under the traffic hold, restore the last mutually compatible, security-reviewed Render deployment and frontend, then verify environment scopes, original build settings, redirects and service health. Follow [Render rollback instructions](https://render.com/docs/rollbacks) and explicitly review automatic deployment state afterward. A previous Vite deployment may require its former preset, output override and routing for future rebuilds. Avoid bringing back an insecure or incompatible checkout. Keep purchasing closed and fix forward if no safe pair exists.

Code rollback does not undo committed orders, inventory, merge receipts, indexes, environment edits or credential rotations. Do not remove uniqueness protections, restore an old database over newer orders, or replay requests blindly. Reconcile in-flight orders read-only. Resume only after the same acceptance gates pass.

## 9. Release decision and remaining risks

| Priority | Gate or limitation | Decision |
| --- | --- | --- |
| Critical if unproven at release | Correct Atlas target, backups, transaction support, required grants and indexes, safe handling of legacy inventory, and a compatible API/UI pair. | Do not open checkout until equivalent staging commits, aborts and role checks pass. Stop on index conflicts. Review unknown historic stock changes individually. |
| High | Real custom-domain authentication against the Render origin, browser privacy settings, verified proxy hops, strict trusted origin list, upstream cache policy and secret hygiene. | Require end-to-end HTTPS acceptance with staging identities. A blocked cross-site cookie can prevent registration persistence, admin access or checkout. Keep the release on hold if supported browsers fail. |
| High | Mobile Lighthouse LCP and blocking remain elevated, with variability across runs. Remote image traffic was blocked in the lab. | Trace the mobile LCP element, image bytes and main-thread tasks on the intended CDN under representative network conditions. A local SEO score of 100 is no guarantee of ranking or indexing. |
| Medium | Small test catalog and admin dataset. No production-like load test. Product search uses regular expressions and public query sizes deserve capacity testing. Two pools and dynamic SSR can amplify cold starts. | Observe query plans, response sizes, index coverage and pool waits using isolated realistic volumes. Do not cache current prices, inventory, checkout totals or authenticated responses to mask latency. |
| Medium | Better Auth client and server use separate lockfiles. Session, expiry and credentialed browser flows were exercised locally. Upstream dependency advisories, hosting logs, historical Git exposure and real dashboard overrides were outside the evidence. | Review supported versions, vendor advisories and logs before rollout. Never assume an ignored file was never tracked. Verify actual deployment settings rather than relying on historical URLs. |
| Low | Cross-engine smoke is narrower than device-level visual review. Legacy custom image hosts, alternate domains and social scrapers have different fetch behavior. | Check rendered pages, responsive breakpoints, animation timing and actual media across representative devices and link previews. |

**Stop point.** Phase 5 changes are local. The release owner must explicitly approve any later Git or deployment work. Retain the isolated test evidence separately from hosted acceptance and field performance.

## 10. Phase 5 file manifest

Content comparison against the working directories as received at the start of Phase 5, including prior local edits. No Git operation or staging comparison was used. This lists changes by path, so the owner can review them separately from the earlier phases.

### Modified (40)

- `backend/.env.example`
- `backend/.gitignore`
- `backend/package-lock.json`
- `backend/package.json`
- `backend/src/app.js`
- `backend/src/config/auth.js`
- `backend/src/config/cloudinary.js`
- `backend/src/config/db.js`
- `backend/src/config/security.js`
- `backend/src/config/transactions.js`
- `backend/src/server.js`
- `backend/tests/auth.test.js`
- `backend/tests/cookies.test.js`
- `backend/tests/isolated.js`
- `backend/tests/measure.js`
- `backend/tests/standalone.test.js`
- `backend/tests/storefront.smoke.js`
- `frontend/.env.example`
- `frontend/.gitignore`
- `frontend/README.md`
- `frontend/src/api/axiosInstance.js`
- `frontend/src/api/index.js`
- `frontend/src/app/(store)/page.jsx`
- `frontend/src/app/admin/_components/AdminShell.jsx`
- `frontend/src/app/robots.js`
- `frontend/src/app/sitemap.js`
- `frontend/src/components/ProductControls.jsx`
- `frontend/src/components/common/HeroMotion.jsx`
- `frontend/src/components/common/HeroSection.jsx`
- `frontend/src/components/common/Navbar.jsx`
- `frontend/src/components/common/ProductCard.jsx`
- `frontend/src/components/common/StorefrontPrimitives.jsx`
- `frontend/src/lib/metadata.js`
- `frontend/src/lib/seo.jsx`
- `frontend/src/lib/validateEnvironment.js`
- `frontend/src/services/serverCatalog.js`
- `frontend/src/views/BrandPages.jsx`
- `frontend/src/views/Collection.jsx`
- `frontend/tests/routes.smoke.js`
- `frontend/tests/session.test.js`

### Added (4)

- `backend/tests/lab.js`
- `backend/tests/lighthouse.js`
- `frontend/docs/phase-5.md`
- `frontend/src/components/common/HeroSection.module.css`

### Removed (1)

- `backend/src/utils/jwt.js`

## 11. Complete project source tree

Includes source, public assets, tests, docs, lockfiles and examples for both repositories. Omits dependency directories, generated .next and dist builds, Git metadata, and real .env and .env.local files. Test-only browser and Lighthouse downloads are inside node_modules.

```text
vyora/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── auth.js
│   │   │   ├── cloudinary.js
│   │   │   ├── db.js
│   │   │   ├── security.js
│   │   │   └── transactions.js
│   │   ├── middlewares/
│   │   │   ├── authMiddleware.js
│   │   │   ├── requestSecurity.js
│   │   │   └── uploadMiddleware.js
│   │   ├── models/
│   │   │   ├── Cart.js
│   │   │   ├── Category.js
│   │   │   ├── Order.js
│   │   │   ├── Product.js
│   │   │   └── Wishlist.js
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   │   ├── auth.controller.js
│   │   │   │   ├── auth.routes.js
│   │   │   │   └── auth.service.js
│   │   │   ├── cart/
│   │   │   │   ├── cart.controller.js
│   │   │   │   ├── cart.routes.js
│   │   │   │   └── cart.service.js
│   │   │   ├── category/
│   │   │   │   ├── category.controller.js
│   │   │   │   ├── category.routes.js
│   │   │   │   └── category.service.js
│   │   │   ├── order/
│   │   │   │   ├── checkout.js
│   │   │   │   ├── order.controller.js
│   │   │   │   ├── order.routes.js
│   │   │   │   └── order.service.js
│   │   │   ├── product/
│   │   │   │   ├── product.controller.js
│   │   │   │   ├── product.routes.js
│   │   │   │   └── product.service.js
│   │   │   └── wishlist/
│   │   │       ├── wishlist.controller.js
│   │   │       ├── wishlist.routes.js
│   │   │       └── wishlist.service.js
│   │   ├── utils/
│   │   │   └── commerce.js
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   ├── auth.test.js
│   │   ├── checkout.test.js
│   │   ├── cookies.test.js
│   │   ├── isolated.js
│   │   ├── lab.js
│   │   ├── lighthouse.js
│   │   ├── measure.js
│   │   ├── standalone.test.js
│   │   └── storefront.smoke.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package-lock.json
│   └── package.json
└── frontend/
    ├── docs/
    │   ├── phase-3-4.md
    │   └── phase-5.md
    ├── public/
    │   ├── favicon.svg
    │   ├── icons.svg
    │   └── veyora-mark.svg
    ├── src/
    │   ├── api/
    │   │   ├── accountRequest.js
    │   │   ├── adminApi.js
    │   │   ├── authApi.js
    │   │   ├── authClient.js
    │   │   ├── axiosInstance.js
    │   │   ├── cartApi.js
    │   │   ├── catalogApi.js
    │   │   ├── index.js
    │   │   ├── orderApi.js
    │   │   ├── sessionObserver.js
    │   │   └── wishlistApi.js
    │   ├── app/
    │   │   ├── (store)/
    │   │   │   ├── (customer)/
    │   │   │   │   ├── account/
    │   │   │   │   │   └── page.jsx
    │   │   │   │   ├── cart/
    │   │   │   │   │   └── page.jsx
    │   │   │   │   ├── checkout/
    │   │   │   │   │   └── page.jsx
    │   │   │   │   ├── forgot-password/
    │   │   │   │   │   └── page.jsx
    │   │   │   │   ├── login/
    │   │   │   │   │   └── page.jsx
    │   │   │   │   ├── order-confirmation/
    │   │   │   │   │   └── page.jsx
    │   │   │   │   ├── orders/
    │   │   │   │   │   └── page.jsx
    │   │   │   │   ├── register/
    │   │   │   │   │   └── page.jsx
    │   │   │   │   ├── search/
    │   │   │   │   │   └── page.jsx
    │   │   │   │   ├── wishlist/
    │   │   │   │   │   └── page.jsx
    │   │   │   │   └── loading.jsx
    │   │   │   ├── about/
    │   │   │   │   └── page.jsx
    │   │   │   ├── contact/
    │   │   │   │   └── page.jsx
    │   │   │   ├── privacy/
    │   │   │   │   └── page.jsx
    │   │   │   ├── product/
    │   │   │   │   └── [slug]/
    │   │   │   │       ├── layout.jsx
    │   │   │   │       ├── loading.jsx
    │   │   │   │       └── page.jsx
    │   │   │   ├── shipping-returns/
    │   │   │   │   └── page.jsx
    │   │   │   ├── shop/
    │   │   │   │   ├── [slug]/
    │   │   │   │   │   ├── layout.jsx
    │   │   │   │   │   ├── loading.jsx
    │   │   │   │   │   └── page.jsx
    │   │   │   │   └── page.jsx
    │   │   │   ├── terms/
    │   │   │   │   └── page.jsx
    │   │   │   ├── layout.jsx
    │   │   │   └── page.jsx
    │   │   ├── admin/
    │   │   │   ├── _components/
    │   │   │   │   ├── AdminShell.jsx
    │   │   │   │   └── Feedback.jsx
    │   │   │   ├── categories/
    │   │   │   │   ├── CategoriesPanel.jsx
    │   │   │   │   ├── CategoryFormModal.jsx
    │   │   │   │   └── page.jsx
    │   │   │   ├── orders/
    │   │   │   │   ├── OrdersPanel.jsx
    │   │   │   │   └── page.jsx
    │   │   │   ├── products/
    │   │   │   │   ├── page.jsx
    │   │   │   │   ├── ProductFormModal.jsx
    │   │   │   │   └── ProductsPanel.jsx
    │   │   │   ├── users/
    │   │   │   │   ├── page.jsx
    │   │   │   │   └── UsersPanel.jsx
    │   │   │   ├── layout.jsx
    │   │   │   ├── loading.jsx
    │   │   │   └── page.jsx
    │   │   ├── error.jsx
    │   │   ├── layout.jsx
    │   │   ├── not-found.jsx
    │   │   ├── robots.js
    │   │   └── sitemap.js
    │   ├── assets/
    │   │   ├── banner add.png
    │   │   ├── belt_product.webp
    │   │   ├── hero_belt.png
    │   │   ├── hero_perfume_extracted.png
    │   │   ├── logo_tight.png
    │   │   ├── logo.png
    │   │   ├── perfume_editorial.webp
    │   │   ├── veyora_bag.png
    │   │   └── WhatsApp Image 2026-10-13 at 11.44.44 AM.jpeg
    │   ├── components/
    │   │   ├── common/
    │   │   │   ├── BannerAdd.jsx
    │   │   │   ├── BenefitItem.jsx
    │   │   │   ├── BenefitsSection.jsx
    │   │   │   ├── Footer.jsx
    │   │   │   ├── FooterControls.jsx
    │   │   │   ├── HeroMotion.jsx
    │   │   │   ├── HeroSection.jsx
    │   │   │   ├── HeroSection.module.css
    │   │   │   ├── index.js
    │   │   │   ├── MotionPrimitives.jsx
    │   │   │   ├── Navbar.jsx
    │   │   │   ├── ProductCard.jsx
    │   │   │   ├── SiteLayout.jsx
    │   │   │   └── StorefrontPrimitives.jsx
    │   │   ├── layout/
    │   │   ├── product/
    │   │   ├── CatalogImage.jsx
    │   │   ├── PageLoader.jsx
    │   │   ├── ProductControls.jsx
    │   │   └── Storefront.jsx
    │   ├── data/
    │   ├── fonts/
    │   │   ├── dm-sans-latin-wght-normal.woff2
    │   │   ├── dm-sans-LICENSE.txt
    │   │   ├── playfair-display-latin-wght-italic.woff2
    │   │   ├── playfair-display-latin-wght-normal.woff2
    │   │   └── playfair-display-LICENSE.txt
    │   ├── lib/
    │   │   ├── metadata.js
    │   │   ├── seo.jsx
    │   │   └── validateEnvironment.js
    │   ├── services/
    │   │   ├── adminService.js
    │   │   ├── authService.js
    │   │   ├── catalogService.js
    │   │   ├── checkout.js
    │   │   ├── listing.js
    │   │   ├── normalizeCatalog.js
    │   │   ├── orderService.js
    │   │   ├── paymentService.js
    │   │   └── serverCatalog.js
    │   ├── store/
    │   │   ├── context.js
    │   │   ├── StoreProvider.jsx
    │   │   ├── useAuthStore.js
    │   │   ├── useCartStore.js
    │   │   ├── useCatalogStore.js
    │   │   └── useShopStore.js
    │   ├── utils/
    │   │   ├── format.js
    │   │   └── images.js
    │   ├── views/
    │   │   ├── shopping/
    │   │   │   ├── CartPage.jsx
    │   │   │   ├── CheckoutPage.jsx
    │   │   │   ├── OrderConfirmationPage.jsx
    │   │   │   ├── OrdersPage.jsx
    │   │   │   ├── SyncFeedback.jsx
    │   │   │   └── WishlistPage.jsx
    │   │   ├── AccountPages.jsx
    │   │   ├── BrandPages.jsx
    │   │   ├── Collection.jsx
    │   │   ├── HomePage.jsx
    │   │   ├── ProductPage.jsx
    │   │   ├── RelatedProducts.jsx
    │   │   ├── ShopPages.jsx
    │   │   └── ShoppingPages.jsx
    │   ├── brand-overrides.css
    │   └── index.css
    ├── tests/
    │   ├── catalog.test.js
    │   ├── checkout.test.js
    │   ├── routes.smoke.js
    │   └── session.test.js
    ├── .env.example
    ├── .gitignore
    ├── .oxlintrc.json
    ├── AGENTS.md
    ├── next.config.mjs
    ├── package-lock.json
    ├── package.json
    ├── postcss.config.mjs
    └── README.md
```
