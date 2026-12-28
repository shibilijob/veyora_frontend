import { catalogApi } from "../src/api/catalogApi.js";
import assert from "node:assert/strict";
import test from "node:test";
import { cardProduct, normalizeCategory, normalizeProduct } from "../src/services/normalizeCatalog.js";
import { listingParams, sortKey } from "../src/services/listing.js";

test("the initial listing and interactive filters use the Express query contract", () => {
  assert.deepEqual(listingParams("crafts", "price-high", 2, "frame", 3500), {
    category: "crafts", sort: "-price", page: 2, limit: 12, search: "frame", maxPrice: 3500,
  });
  assert.equal(listingParams(undefined, "newest").maxPrice, undefined);
  assert.equal(listingParams(undefined, "newest").sort, "-createdAt");
  assert.equal(sortKey(["popular", "newest"]), "featured");
  assert.equal(sortKey("constructor"), "featured");
});

test("catalog normalization uses the effective price and populated category", () => {
  const category = { name: "Crafts", slug: "crafts", image: { url: "/photo.jpg" } };
  const product = normalizeProduct({
    _id: "1", title: "Frame", price: 400, discountPrice: 249, stock: 0, category,
    images: [category.image, "/side.jpg"],
  });
  assert.equal(product.price, 249);
  assert.equal(product.compareAt, 400);
  assert.equal(product.stock, 0);
  assert.equal(product.categorySlug, normalizeCategory(category).slug);
  assert.deepEqual(product.images, ["/photo.jpg", "/side.jpg"]);
  assert.equal(normalizeProduct({ price: 400, discountPrice: 0 }).price, 400);
});

test("card payload retains purchasing and guest wishlist fields without the full gallery", () => {
  const product = normalizeProduct({
    _id: "1", slug: "frame", title: "Frame", price: 400, discountPrice: 249, stock: 3,
    variants: ["wide"], description: "Long product story", images: ["/main.jpg", "/side.jpg"],
  });
  const card = cardProduct(product);
  assert.equal(card.id, "1");
  assert.equal(card.price, 249);
  assert.equal(card.compareAt, 400);
  assert.equal(card.stock, 3);
  assert.deepEqual(card.variants, ["wide"]);
  assert.deepEqual(card.images, ["/main.jpg"]);
  assert.equal("description" in card, false);
  assert.equal(product.images.length, 2);
});

test("public queries omit credentials, preserve filters and never cache availability", async (t) => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push({ url, options });
    return Response.json({ success: true, products: [{ stock: calls.length }] });
  });
  const params = listingParams("belt", "price-low", 2, "red & white");
  const controller = new AbortController();
  await catalogApi.getProducts(params, controller.signal);
  const latest = await catalogApi.getProducts(params);
  assert.equal(latest.products[0].stock, 2);
  const { url, options } = calls[0];
  assert.equal(url.searchParams.get("search"), "red & white");
  assert.equal(url.searchParams.get("sort"), "price");
  assert.equal(url.searchParams.has("maxPrice"), false);
  assert.equal(options.credentials, "omit");
  assert.equal(options.cache, "no-store");
  controller.abort();
  assert.ok(options.signal.aborted);
});
