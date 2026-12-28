# Veyora • Phase 3 and Phase 4

The baseline was the existing uncommitted Next.js migration with Phases 1 and 2 already applied. Only frontend application code, documentation and test infrastructure changed in these two phases. No production backend code, database schema, indexes, dependencies or live records changed. Nothing was deployed.

## Architecture

- The root layout owns local fonts, styles and the existing scoped Zustand provider. One storefront layout now covers the catalog, home, content and customer routes. The customer loading boundary stays below the storefront layout so it cannot commit a successful response before an invalid catalog slug returns 404.
- The shared admin layout handles the session gate, navigation and selected section. The default Products & Stock panel is available at both `/admin` and `/admin/products`. The other three sections are `/admin/categories`, `/admin/users` and `/admin/orders`. Unknown admin subpaths return 404. Deep links carry the intended section through login. Page metadata excludes all five routes from indexing. Express remains responsible for authentication and authorization.
- Each section owns its queries and feedback. Opening a different section can reset local form or filter state. The browser history follows the selected section. Product and category dialogs load on demand. Shopping views import their own route-specific code.
- The footer, hero structure, collection banner, breadcrumbs, grids and skeletons can render on the server. Motion elements, filters, account controls, newsletter input, store subscriptions and product interactions retain client boundaries. The Framer Motion feature set covers the existing transitions, stagger, spring, viewport and scroll effects.
- Browser reads of the public catalog omit credentials and use no-store. The server retains request-level memoization and uncached price and stock reads. No shared cache of inventory, customer data or checkout totals was introduced. Better Auth still verifies the session. Authenticated operations retain credentialed Axios and identity checks, including while the HTTP client loads.

## Before and after

Shared modern JavaScript across all five routes went from **254,920 to 226,928 gzip bytes**. The reduction was **27,992 bytes (11.0%)**. The following columns show the original and final medians.

| Route | JS gzip bytes | JS reduction | Express GETs | FCP ms | LCP ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| `/` | 258,839 → 229,403 | 11.4% | 5 → 4 | 268 → 364 | 1768 → 1764 |
| `/shop` | 263,784 → 231,706 | 12.2% | 4 → 3 | 252 → 172 | 1236 → 1048 |
| `/product/fixture` | 262,467 → 229,805 | 12.4% | 5 → 4 | 224 → 184 | 1408 → 1084 |
| `/about` | 254,920 → 226,928 | 11.0% | 2 → 1 | 312 → 132 | 312 → 132 |
| `/admin` | 277,117 → 269,586 | 2.7% | 2 → 2 | 272 → 132 | 516 → 232 |

Home and shop reused the server category list, reducing category list reads from two to one on each. The product page avoided a speculative category detail read. On pages without a server list, category links load near the footer. About's deferred read can occur after scrolling. Signed-in sessions, interactions and opening dialogs can load additional code. The cart now uses a successful merge response without an immediate second read. Product filtering in admin does not refetch categories on every search. Live search cancels superseded requests and submitting an already displayed query avoids a duplicate query.

**Timing caveat.** Home first contentful paint increased by 96 ms in this comparison. Home largest contentful paint changed by only 4 ms. The sample cannot establish the cause or a reliable improvement on that page. Smaller scripts do not guarantee faster paint in every run.

### Method

The same harness ran against production-mode Next.js, Express on loopback and a fresh disposable MongoDB replica set. The fixture has one active category and one image-free product. Each route used three fresh, anonymous, headless Chrome contexts at 1366 × 768, sampled 2.1 seconds after load. Requests to external hosts and the remote image optimization path were blocked in the measurement pass. Server-side caches and local machine load can differ between samples. The admin measurement covers the signed-out gate.

The script counts unique modern external scripts in the document, excludes legacy nomodule scripts and gzip-compresses each file with Node. Shared bytes are the intersection across the five sampled routes and runs. Express GET counts include server and browser requests within the sample window, excluding preflight. FCP is first contentful paint. LCP is the last largest-contentful-paint entry observed within that window. These measurements exclude inline HTML, serialized React data, CSS, images and production network effects. No real-user Core Web Vitals, INP, CLS, production CDN costs or authenticated admin performance were measured.

## Verification

| Check | Outcome |
| --- | --- |
| Phase 3 checkpoint | Frontend lint and 9 tests passed, local production-mode build passed, 2 route tests and the Chrome journey passed before Phase 4 |
| Final frontend tests | 13 passed, 0 failed, 0 skipped |
| Final backend tests | 20 passed, 0 failed, 0 skipped, including authorization, concurrency, duplicate submissions, rollback, cancellation and standalone refusal |
| Route checks | 2 passed, including public metadata, missing slug status codes, private metadata and sitemap exclusions |
| Chrome | 1 journey passed, covering hero animation, newsletter, mobile drawer, filters, search and Back, guest registration, changed total, COD, role checks, admin sections, dialogs, admin search and failed logout recovery |
| Lint | Frontend clean. Backend Oxlint exited 0 with the pre-existing empty-file warning in backend/src/utils/jwt.js |
| Builds | Next.js 16.5.3 loopback production-mode builds and HTTPS-configured production build passed. Final static generation completed 24 of 24 steps |
| Git whitespace checks | Passed in both repositories |

The tests used temporary databases. No external payment, media upload or deletion was performed. The HTTPS build used the same storefront and API settings as the Phase 1 and 2 checks. Cross-domain cookie acceptance, browser compatibility outside Chrome, production latency and real catalog image performance remain unverified. The anonymous catalog client uses modern browser AbortSignal APIs. Full visual parity across every browser and breakpoint was not tested.

### Reproduction

Install the pinned dependencies in each project, provide a local mongod executable and Chrome, then run the commands below from the workspace root in PowerShell. The isolated suite uses ports 5188 and 5199. The final standalone build requires the intended HTTPS configuration described in the frontend README.

```powershell
Set-Location frontend
npm run lint
npm test
Set-Location ../backend
../frontend/node_modules/.bin/oxlint.cmd src tests
npm test
$env:PROFILE_STORE = "1"
npm run test:storefront
Remove-Item Env:PROFILE_STORE
Set-Location ../frontend
npm run build
```

## Modified files

Paths below are relative to the workspace. Braces group files in a common directory. The complete tree follows. The former `frontend/src/views/AdminPage.jsx` and `frontend/src/app/admin/[[...path]]/page.jsx` were replaced by the files in the admin subtree. The old `components/commen` folder became `components/common`. The old top-level shop and product folders moved under the storefront group. Routes in the customer group came from the old storefront group, including its loading boundary.

```text
frontend/README.md
frontend/docs/phase-3-4.md
frontend/src/app/{layout,error,not-found}.jsx
frontend/src/app/(store)/layout.jsx
frontend/src/app/(store)/{product,shop}/… (all catalog route files moved here)
frontend/src/app/(store)/(customer)/… (loading boundary and ten customer pages moved here)
frontend/src/app/admin/… (layout, loading, shared components, 5 pages, 4 panels and 2 dialogs)
frontend/src/components/Storefront.jsx
frontend/src/components/common/… (entire commen directory renamed)
frontend/src/components/common/{HeroMotion,FooterControls,ProductCard}.jsx (new)
frontend/src/components/common/{SiteLayout,Navbar,Footer,MotionPrimitives,HeroSection,StorefrontPrimitives}.jsx
frontend/src/api/{accountRequest,sessionObserver}.js (new)
frontend/src/api/{adminApi,authApi,axiosInstance,cartApi,catalogApi,orderApi,wishlistApi}.js
frontend/src/services/{adminService,catalogService,normalizeCatalog,orderService}.js
frontend/src/store/{StoreProvider.jsx,useCatalogStore.js,useShopStore.js}
frontend/src/views/{AccountPages,BrandPages,Collection,HomePage,ProductPage,RelatedProducts,ShopPages,ShoppingPages}.jsx
frontend/src/views/shopping/… (5 separate shopping screens and SyncFeedback.jsx)
frontend/tests/{catalog.test,checkout.test,routes.smoke,session.test}.js
backend/tests/{isolated,storefront.smoke,measure}.js
```

## Complete project source tree

Dependency directories, Git internals, generated builds and private environment files are omitted. The example environment files are included.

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
│   │   │   ├── commerce.js
│   │   │   └── jwt.js
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   ├── auth.test.js
│   │   ├── checkout.test.js
│   │   ├── cookies.test.js
│   │   ├── isolated.js
│   │   ├── measure.js
│   │   ├── standalone.test.js
│   │   └── storefront.smoke.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package-lock.json
│   └── package.json
└── frontend/
    ├── docs/
    │   └── phase-3-4.md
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
