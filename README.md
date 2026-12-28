# VEYORA.LUX storefront

This JavaScript app runs on Next.js 16.5.3 with the App Router, React 19, Tailwind 4, Framer Motion and Zustand. Express remains the sole backend for the catalog, Better Auth, cart, wishlist, orders and administration.

## Local setup

Use Node.js 22.20 or newer on the Node 22 line, or Node 24. Install packages with `npm ci` in each repository on first setup. Start Express from the backend directory with `npm run dev` and its own database and authentication settings.

In the frontend directory, copy `.env.example` to `.env.local` if you do not already have a local file. Run `npm run dev` and open http://localhost:5173. This port matches the backend's default trusted origin.

| Frontend setting | Local value | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000/api` | Express API base, including /api |
| `NEXT_PUBLIC_AUTH_URL` | `http://localhost:5000` | Better Auth backend origin |
| `SITE_URL` | `http://localhost:5173` | Absolute storefront origin for canonical links, social metadata, structured data, sitemap and robots |
| `CATALOG_API_URL` | Optional | Server-only Express base including /api if internal routing differs from the browser URL |

Use the intended environment's HTTPS origins for deployment. Keep MongoDB, Better Auth and Cloudinary credentials exclusively in the backend environment.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server on port 5173 |
| `npm run lint` | Oxlint on application code, configuration and tests |
| `npm test` | Node tests for catalog, authentication, configuration, checkout and guest sync |
| `npm run build` | Optimized Next.js production build |
| `npm start` | Serve the production build on the host's PORT or 3000 |
| `npm start -- -p 5173` | Local production check using the existing Express trusted origin |
| `npm run test:smoke` | Read-only HTTP checks against a running production build and active catalog. Set `TEST_URL` to override http://localhost:5173 |

Run the smoke suite from another terminal. The tests use real category and product URLs from the sitemap and expect at least one active entry of each kind. Use an isolated test database for transactions.

For the full local suite, install both projects' dependencies and run `npm test` in each directory. In the backend, `npm run test:storefront` builds Next.js with loopback settings, runs the existing route tests and drives headless Chrome through guest checkout, a price change and failed logout recovery. It requires free ports 5188 and 5199 and an installed Chrome browser. `TEST_BROWSER` can select another Chromium channel or the Playwright engines firefox and webkit. The backend tests start disposable local MongoDB instances. Set `MONGOD_BINARY` to the mongod executable if it is outside PATH or the Windows MongoDB 8.2 installation directory. Rebuild with the intended production settings after running the storefront suite.

Production builds require explicit HTTPS URLs, including any optional `CATALOG_API_URL`. For isolated local checks only, `VEYORA_LOCAL_TEST=1` allows HTTP when all configured URLs are loopback and the build is outside Vercel. Keep this variable unset on deployed environments.

For the isolated performance comparison, set `PROFILE_STORE=1` when running `npm run test:storefront` from the backend. This adds three fresh Chrome contexts per sampled route and reports median local paint times, API reads and gzip script sizes. See [the Phase 3 and 4 report](docs/phase-3-4.md) for the source tree and measurement limits.

For image fixtures, authenticated admin benchmarks, Lighthouse, the full environment matrix and the manual release checklist, see [Phase 5](docs/phase-5.md). Run one storefront suite at a time. It owns the local production build directory and both loopback ports during each run.

## Structure and rendering

- `src/app/layout.jsx` loads local fonts, styles and the scoped store provider shared across all routes.
- `src/app/(store)/layout.jsx` owns the storefront shell. Shop, products, home, brand and policy pages share it. The nested `(customer)` group scopes the loading fallback to authentication, account, search and shopping pages. Neither group adds a URL prefix.
- `src/app/(store)/shop`, `shop/[slug]` and `product/[slug]` render the catalog. Slug layouts check for missing records before streaming the loading UI. Metadata and pages reuse the same request-scoped React cache.
- `src/app/admin/layout.jsx` provides shared access feedback and navigation. The Products panel serves both `/admin` and `/admin/products`. Categories, users and orders have separate routes and the two editing forms load on demand. Express checks permissions on every protected call.
- `src/views` and `src/components` hold the original layouts, controls, product cards and animation components. `src/fonts` contains DM Sans and Playfair Display Latin variable fonts from Fontsource with their OFL licenses.
- `src/services/serverCatalog.js` makes anonymous, uncached Express reads. Home streams its independent grids. The shop renders the first page on the server and uses the existing API for filtering, sorting and pagination. Related products load separately. The sitemap enumerates active products across pages.
- `src/lib` builds social, canonical and robots metadata, plus Organization, WebSite, Product, CollectionPage and BreadcrumbList JSON-LD. Private pages and search are excluded from the sitemap and marked noindex.
- Browser catalog reads use anonymous, uncached fetch requests. Account and admin operations keep credentialed requests and session checks. Static account and bag shells contain no user data. Zustand restores guest storage after hydration using the existing `veyora-shop-v2` key. It rechecks guest items and syncs signed-in bags and wishlists with Express. Orders load by ID on refresh.
- `next.config.mjs` and `src/utils/images.js` allow optimization for the store's Cloudinary upload path and the exact editorial image. If the cloud account changes, update the public path. Other legacy images load directly in the browser.

## Deployment

1. Select the frontend repository as the Next.js project root. On Vercel switch the old Vite framework preset to Next.js, clear any custom static output directory and remove any dashboard rewrite to index.html. For Node hosting use `npm ci`, `npm run build` and `npm start`.
2. Set all three required frontend variables to HTTPS URLs before building. For the existing Render service the API base is `https://veyora-backend-1jn0.onrender.com/api` and the auth origin is `https://veyora-backend-1jn0.onrender.com`. Set `SITE_URL` to the actual public storefront origin. Rebuild when changing these values.
3. Keep Express deployed separately. Include the exact storefront origin in its comma-separated `CLIENT_URL`, set `BETTER_AUTH_URL` to the HTTPS backend origin and use production cookie settings. Prefer same-site HTTPS subdomains when possible. Cross-site browser cookie restrictions can otherwise prevent sessions.
4. Ensure the Next.js runtime can reach Express and the image hosts. Keep shared caches from storing credentialed Express responses. Verify a product refresh, missing slug, sitemap, login, order history and checkout on staging before switching traffic.

## Security and checkout rollout

Release both applications together. Existing URLs are unchanged. The order endpoint requires an `Idempotency-Key` header plus the reviewed items (`lineId`, `productId` and `quantity`) and `expectedTotal`. Keep the same key for retries. Read the cart again after a price or availability conflict and ask the customer to confirm again. Cash on delivery is the supported payment method. The guest merge endpoint takes a stable `mergeId`, cart items and wishlist IDs. Replays are scoped to the authenticated account.

Express requires a MongoDB replica set or transaction-capable sharded cluster for checkout, order transitions and guest transfers. Use `NODE_ENV=production` and configure a strong `BETTER_AUTH_SECRET`, `MONGO_URI`, `CLIENT_URL` and `BETTER_AUTH_URL`. Configure Cloudinary separately for uploads. Set `TRUST_PROXY_HOPS` only after verifying the proxy chain and forwarded IP handling. All browser writes must include an allowed Origin. Allow credentialed requests and the Idempotency-Key header through the proxy.

Allow the backend to create its indexes before traffic starts. These include a partial unique order index on user and idempotencyKey and a TTL index on auth_limits.expiresAt. Guest merge receipts are retained in guest_merges for replay safety. No historical order backfill is required for the new index. Review legacy orders with missing products, invalid quantities or inconsistent prior deductions separately before cancellation. Cancellations fail atomically if inventory cannot be restored.

## Migration notes

Added `next` and `@tailwindcss/postcss`. Removed `vite`, `@vitejs/plugin-react`, `@tailwindcss/vite`, `react-router-dom` and unused `autoprefixer`. Next.js handles route splitting. The frontend remains JavaScript with no separate TypeScript project.

The original checkout supports cash on delivery. Password assistance directs shoppers to the concierge, and the newsletter form still gives local confirmation. No new payment or mailing services were introduced.
