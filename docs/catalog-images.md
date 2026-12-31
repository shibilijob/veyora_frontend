# Catalog image investigation

31 December 2026 · Veyora.lux · Next.js 16.5.3

## Root cause

The server rendered category tiles, product cards and galleries inside elements with inline `opacity: 0` and a vertical offset. Framer Motion normally reveals them after hydration when they enter the viewport. A failed JavaScript download can leave those elements transparent indefinitely. The existing `scripting: none` rule only covers browsers with scripting disabled. Chrome still reports scripting as enabled when a script request fails.

On a fresh mobile visit to [the production storefront](https://veyora-frontend.vercel.app/), Chrome reported `ERR_CONNECTION_RESET` on several Next.js scripts. The images and reveals stalled. Reloading restored them. To isolate visibility from delivery, I blocked only external Next.js scripts in Chrome and allowed the HTML, CSS and image requests through. All 11 homepage catalog images decoded with nonzero dimensions and HTTP 200 responses. **All 11 remained hidden after scrolling.** The same check left all four shop images and the product gallery transparent. This confirms the rendering failure. The browser trace cannot establish where the connection reset originated.

There was a second, independently reproducible failure mode. With scripts working, a simulated reset on one category image and a simulated 502 on one product image at `/_next/image` left three homepage slots with zero natural width. The same product appeared twice. Both original URLs returned 200. A refresh with the failures removed restored all three. No spontaneous optimizer 502 was observed.

## Other findings

- Fresh Chrome contexts used disabled HTTP cache and blocked service workers. The browser setting leaves the Vercel edge cache intact. Both optimizer cache hits and misses returned 200 on successful visits. One product detail request changed from MISS to HIT on refresh.
- All eight distinct homepage originals returned 200 directly. The catalog used the configured HTTPS account and upload path, without query strings. No change to `remotePatterns` was needed.
- Server HTML contained the initial image tags, including the streamed homepage grids. The initial shop render reused the server response. No missing catalog records or React hydration mismatch explained the reproduced failures. Server catalog reads remain uncached across requests.
- Below-fold images loaded on scroll. Normal hydration left offscreen cards hidden until they entered view, including after the fallback deadline. Eager loading, lazy loading, responsive sizes, priorities and animation settings are unchanged.

## Changes

| File | Change |
| --- | --- |
| `src/components/common/MotionPrimitives.jsx` | Mark each scroll reveal and staggered item independently so streamed sections can recover. |
| `src/components/common/ProductCard.jsx` | Apply the same protection to the card's own motion wrapper. |
| `src/index.css` | After three seconds, restore opacity and position for reveals still waiting for hydration. |
| `src/components/common/revealFallback.js` | Disarm the CSS fallback when each wrapper mounts. Keep already revealed content visible during late hydration. |
| `src/components/CatalogImage.jsx` | Keep Next.js optimization on the normal path. On error, replace the failed responsive image with the original Cloudinary URL once. A new source resets the fallback. Legacy URLs still load directly. |
| `tests/images.smoke.js` | Add independent Chrome checks for normal delivery, missing scripts and unavailable optimization. |

## Local production build results

The build used the public storefront and API origins via process environment overrides. The server listened on loopback and read the public catalog. No environment files or deployments changed.

| Check | Result |
| --- | --- |
| Production build, lint, unit tests, route and SEO smoke tests | Passed. 24 static generation steps, 13 unit tests and 2 route tests. |
| Fresh desktop and mobile visits | Passed without refresh. Home 11/11, shop 4/4, Crafts 2/2, gold foil frame detail 1/1. |
| Additional cold mobile visits | All four live category routes and all four product detail routes passed. |
| Client navigation, desktop and mobile | Home → Crafts → product → shop passed with one document request per session. |
| External Next.js scripts blocked | All 18 catalog image slots across the four representative pages became visible without a refresh. |
| Optimizer errors in Chrome | Affected slots recovered directly from Cloudinary on all four page types. When both sources failed, the direct request stopped after one attempt. |
| JavaScript delayed 5.4 seconds | The product gallery was visible before hydration and stayed visible through hydration. |
| Repeatable homepage browser checks | 3/3 passed. |

The hosted API rejected browser requests from the loopback origin for session and footer category reads under CORS. These were separate from server catalog reads and image loading. The corresponding hosted requests succeeded. No CORS settings changed.

The CSS fallback requires the stylesheet and rendered markup. Interactive controls still depend on scripts. Direct image recovery requires working JavaScript and a reachable original. The updated build was tested locally only.

## Repeat the browser checks

Use a running production build, installed Chrome and an active catalog with Cloudinary category and product images. From the frontend directory, install the optional browser tool in the ignored test directory and run the suite.

```powershell
npm install --prefix ./tests --no-save --package-lock=false playwright-core@1.66.1 --no-audit --no-fund --ignore-scripts
$env:TEST_URL = 'http://localhost:5173'
node --test tests/images.smoke.js
```

The tests intercept requests inside their own browser contexts. They do not change hosted assets or catalog data.
