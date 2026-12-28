// Cart subdocument IDs are stable across retries, tabs and reloads. A new
// purchase creates new lines, even when it contains exactly the same products.
export function checkoutRequest(lines, shippingAddress, paymentMethod, expectedTotal) {
  const items = lines.map(({ lineId, productId, quantity }) => ({ lineId, productId, quantity }));
  const first = items.map((item) => item.lineId).sort()[0];
  if (!first || items.some((item) => !item.lineId)) throw new Error("Refresh your bag before checkout.");
  return { items, shippingAddress, paymentMethod, expectedTotal, idempotencyKey: "bag_" + first };
}

export function needsReview(error) {
  return error.status === 409 && ["TOTAL_CHANGED", "CART_CHANGED", "STOCK_CHANGED"].includes(error.data?.code);
}
