import assert from "node:assert/strict";
import test from "node:test";

const base = process.env.TEST_URL || "http://localhost:5173";

const origin = new URL(process.env.SITE_URL || base).origin;

function checkMeta(html, path) {
  const url = origin + path;
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
  const social = html.match(/<meta property="og:url" content="([^"]+)"/);
  assert.equal(new URL(canonical[1]).href, url, path);
  assert.equal(new URL(social[1]).href, url, path);
  for (const key of ["description", "og:title", "og:description", "og:image", "twitter:title",
    "twitter:description", "twitter:image", "twitter:card"]) {
    const tag = html.match(new RegExp('<meta (?:name|property)="' + key + '" content="([^"]+)"'));
    assert.ok(tag, path + " " + key);
    if (key.endsWith(":image")) assert.match(tag[1], /^https?:\/\//);
  }
  assert.doesNotMatch(html, /name="robots" content="noindex/);
  const records = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .flatMap((entry) => {
      const data = JSON.parse(entry[1]);
      assert.equal(data["@context"], "https://schema.org");
      return data["@graph"] || [data];
    });
  const get = (type) => records.find((data) => data["@type"] === type);
  if (path === "/") {
    assert.equal(get("Organization").url, url);
    assert.equal(get("WebSite").publisher["@id"], get("Organization")["@id"]);
    return;
  }
  const trail = get("BreadcrumbList").itemListElement;
  assert.equal(trail.at(-1).item, url);
  trail.forEach((item, index) => {
    assert.equal(item.position, index + 1);
    assert.equal(new URL(item.item).origin, origin);
    assert.ok(item.name);
  });
  if (path.startsWith("/product/")) {
    const product = get("Product");
    assert.equal(product.url, url);
    assert.equal(product.offers["@type"], "Offer");
    assert.equal(product.offers.url, url);
    assert.equal(product.offers.priceCurrency, "INR");
    assert.ok(Number.isFinite(product.offers.price));
    assert.match(product.offers.availability, /^https:\/\/schema.org\/(InStock|OutOfStock)$/);
    assert.ok(!product.review && !product.aggregateRating);
  }
}

async function read(path, status = 200) {
  const res = await fetch(new URL(path, base), { redirect: "manual" });
  const body = await res.text();
  assert.equal(res.status, status, path);
  return body;
}

test("public routes, metadata and real catalog URLs are in the server response", async () => {
  const xml = await read("/sitemap.xml");
  const paths = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
  const robots = await read("/robots.txt");
  assert.match(robots, /Sitemap: https?:\/\/.*\/sitemap\.xml/);
  assert.ok(robots.includes("Sitemap: " + origin + "/sitemap.xml"));
  assert.doesNotMatch(robots, /Disallow:/);
  assert.equal(paths.length, new Set(paths).size);
  for (const [, loc] of xml.matchAll(/<loc>(.*?)<\/loc>/g)) {
    assert.equal(loc, origin + new URL(loc).pathname);
  }
  for (const path of ["/", "/shop", "/about", "/terms", "/privacy", "/shipping-returns", "/contact"]) {
    assert.ok(paths.includes(path), path);
    const html = await read(path);
    checkMeta(html, path);
    if (path === "/shop") checkMeta(await read(path + "?page=2&sort=newest"), path);
    assert.match(html, /<link rel="canonical" href="https?:\/\//);
    assert.match(html, /<meta property="og:title"/);
    assert.match(html, /<meta name="twitter:card"/);
    if (path === "/") assert.match(html, /"@type":"Organization"/);
  }
  for (const prefix of ["/product/", "/shop/"]) {
    const path = paths.find((p) => p.startsWith(prefix));
    assert.ok(path, "Smoke tests require an active catalog with a " + prefix + " URL");
    const html = await read(path);
    checkMeta(html, path);
    checkMeta(await read(path + "?q=test&page=2&utm_source=share"), path);
    assert.match(html, /<h1/);
    assert.match(html, /"@type":"BreadcrumbList"/);
    assert.match(html, /<meta name="description"/);
    if (prefix === "/product/") {
      assert.match(html, /"@type":"Product"/);
      assert.match(html, /"priceCurrency":"INR"/);
      assert.match(html, /https:\/\/schema.org\/(InStock|OutOfStock)/);
    }
    await read(prefix + "missing-" + crypto.randomUUID(), 404);
  }
  await read("/unknown-page", 404);
  await read("/admin/unknown", 404);
});

test("private routes are excluded from indexing and the sitemap", async () => {
  const xml = await read("/sitemap.xml");
  for (const route of ["login", "register", "forgot-password", "account", "admin", "admin/products",
    "admin/categories", "admin/users", "admin/orders",
    "wishlist", "cart", "checkout", "order-confirmation", "orders", "search"]) {
    const body = await read("/" + route);
    assert.match(body, /<meta name="robots" content="noindex/, route);
    assert.ok(!xml.includes("/" + route + "</loc>"), route);
  }
});
