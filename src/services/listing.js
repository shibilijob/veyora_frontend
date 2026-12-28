const sorts = {
  featured: "-isFeatured,-createdAt",
  newest: "-createdAt",
  popular: "-ratingsAverage,-ratingsQuantity",
  "price-low": "price",
  "price-high": "-price",
};

export function sortKey(value) {
  return typeof value === "string" && Object.hasOwn(sorts, value) ? value : "featured";
}

export function listingParams(category, sort, page = 1, search = "", ceiling = 25000) {
  return {
    category: category || undefined,
    search: search || undefined,
    maxPrice: ceiling < 25000 ? ceiling : undefined,
    sort: sorts[sortKey(sort)],
    page,
    limit: 12,
  };
}
