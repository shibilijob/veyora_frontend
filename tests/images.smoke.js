// Optional Chrome checks against a production build. See docs/catalog-images.md.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { chromium } from "playwright-core";
import { cloudinaryPath } from "../src/utils/images.js";

const base = process.env.TEST_URL || "http://localhost:5173";
const selector = 'main img[src*="res.cloudinary.com"]';
let browser;

before(async () => {
  browser = await chromium.launch({ channel: "chrome" });
});
after(async () => browser?.close());

for (const scenario of ["normal delivery", "missing scripts", "optimizer failure"]) {
  test("first visit shows category and product images with " + scenario, async (t) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      serviceWorkers: "block",
    });
    t.after(() => context.close());
    const page = await context.newPage();
    const session = await context.newCDPSession(page);
    await session.send("Network.enable");
    await session.send("Network.setCacheDisabled", { cacheDisabled: true });

    let blocked = 0;
    if (scenario === "missing scripts") {
      await page.route("**/_next/static/**/*.js", (route) => {
        blocked++;
        return route.abort("connectionreset");
      });
    } else if (scenario === "optimizer failure") {
      await page.route("**/_next/image?*", (route) => {
        const src = new URL(route.request().url()).searchParams.get("url");
        if (!src?.startsWith(cloudinaryPath)) return route.continue();
        blocked++;
        return route.fulfill({ status: 502, body: "Simulated image failure" });
      });
    }

    const response = await page.goto(base, { waitUntil: "domcontentloaded" });
    assert.equal(response.status(), 200);
    const html = await response.text();
    const count = html.match(/<img [^>]*res\.cloudinary\.com[^>]*>/g)?.length;
    assert.ok(count, "Expected server-rendered Cloudinary images");
    assert.ok(await page.locator('.category-section img[src*="res.cloudinary.com"]').count());
    assert.ok(await page.locator('article img[src*="res.cloudinary.com"]').count());

    // Keep looking up the image after scrolling. Recovery replaces the failed node.
    for (let i = 0; i < count; i++) {
      const image = page.locator(selector).nth(i);
      await image.evaluate((img) => img.scrollIntoView({ block: "center", behavior: "instant" }));
      await page.waitForFunction(({ selector, i }) => {
        const img = document.querySelectorAll(selector)[i];
        return img?.complete && img.naturalWidth > 0 && img.offsetWidth > 0 &&
          img.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      }, { selector, i }, { timeout: 15000 });
      const current = await image.evaluate((img) => img.currentSrc);
      if (scenario === "optimizer failure") assert.ok(current.startsWith(cloudinaryPath));
      else assert.equal(new URL(current).pathname, "/_next/image");
    }
    if (scenario !== "normal delivery") assert.ok(blocked > 0);
    if (scenario !== "missing scripts") {
      assert.equal(await page.locator("main [data-reveal-pending]").count(), 0);
    }
  });
}
