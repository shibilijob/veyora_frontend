import test from "node:test";
import assert from "node:assert/strict";
import { checkoutRequest, needsReview } from "../src/services/checkout.js";
import { createShopStore } from "../src/store/useShopStore.js";
import { formatPrice } from "../src/utils/format.js";

test("checkout is bound to the reviewed lines and uses one key across retries", () => {
  const lines = [{ lineId: "a", productId: "first", quantity: 1 }, { lineId: "b", productId: "second", quantity: 2 }];
  const first = checkoutRequest(lines, {}, "COD", 204);
  assert.equal(first.expectedTotal, 204);
  assert.deepEqual(first.items, lines);
  assert.equal(checkoutRequest([...lines].reverse(), {}, "COD", 204).idempotencyKey, first.idempotencyKey);
  assert.notEqual(checkoutRequest([{ ...lines[0], lineId: "c" }], {}, "COD", 204).idempotencyKey, first.idempotencyKey);
  assert.throws(() => checkoutRequest([{}], {}, "COD", 204));
  assert.equal(needsReview({ status: 409, data: { code: "TOTAL_CHANGED" } }), true);
  assert.equal(needsReview({ status: 500 }), false);
  assert.match(formatPrice(204.5), /204\.50/);
});

test("failed guest sync survives reload and retries the same transfer only for its owner", async (t) => {
  const storage = new Map();
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem: (key) => storage.get(key) || null, setItem: (key, value) => storage.set(key, value),
  } });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  });
  let user = null;
  const auth = { getState: () => ({ user, generation: user?.id, isAuthenticated: !!user }) };
  const product = { id: "abc", price: 100, stock: 2 };
  const attempts = [];
  const cart = {
    mergeCart: async (payload) => {
      attempts.push(payload);
      if (attempts.length === 1) throw new Error("Lost response");
      return { data: {} };
    },
    getCart: async () => ({ data: { items: user.id === "one" ? [{ _id: "line", product, quantity: 2 }] : [] } }),
  };
  let failWishlist = true;
  const saved = { getWishlist: async () => {
    if (user.id === "one" && failWishlist) {
      failWishlist = false;
      throw new Error("Wishlist offline");
    }
    return { data: { products: user.id === "one" ? [product] : [] } };
  } };
  const guest = createShopStore(auth, cart, saved);
  await guest.getState().addToCart(product, "", 2);
  await guest.getState().toggleWishlist(product);
  user = { id: "one" };
  await guest.getState().syncOnLogin();
  assert.equal(guest.getState().syncError, "Lost response");
  await assert.rejects(guest.getState().addToCart(product), /finish syncing/);
  assert.equal(attempts[0].items[0].quantity, 2);
  assert.deepEqual(attempts[0].wishlist, ["abc"]);
  const reload = createShopStore(auth, cart, saved);
  await reload.persist.rehydrate();
  user = { id: "two" };
  await reload.getState().syncOnLogin();
  assert.equal(attempts.length, 1);
  assert.deepEqual(reload.getState().cart, []);
  user = { id: "one" };
  await reload.getState().syncOnLogin();
  assert.equal(reload.getState().syncError, "Wishlist offline");
  await reload.getState().syncFromBackend();
  assert.deepEqual(attempts, [attempts[0], attempts[0], attempts[0]]);
  assert.equal(reload.getState().cart[0].lineId, "line");
  assert.equal(reload.getState().cartCount(), 2);
  assert.deepEqual(reload.getState().wishlist, ["abc"]);
  assert.equal(reload.getState().pending.length, 0);
  assert.equal(reload.getState().syncError, null);
});

test("guest transfer reuses the confirmed cart instead of requesting it twice", async () => {
  const user = { id: "one" };
  const auth = { getState: () => ({ user, generation: 1, isAuthenticated: true }) };
  const cart = {
    mergeCart: async () => ({ data: { items: [{ _id: "line", product: { _id: "item", title: "Frame" }, quantity: 1 }] } }),
    getCart: async () => { throw new Error("unexpected second cart read"); },
  };
  const wishlist = { getWishlist: async () => ({ data: { products: [] } }) };
  const shop = createShopStore(auth, cart, wishlist);
  shop.setState({ pending: [{ userId: "one", items: [{ productId: "item", quantity: 1 }] }] });
  await shop.getState().syncFromBackend();
  assert.equal(shop.getState().syncError, null);
  assert.equal(shop.getState().cart[0].lineId, "line");
  assert.equal(shop.getState().pending.length, 0);
});
