"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Edit3, Plus, Search, Trash2 } from "lucide-react";
import { formatPrice } from "../../../utils/format";
import { useCatalogStore } from "../../../store/useCatalogStore";
import { deleteAdminProduct, getAdminCategories, getAdminProducts, updateAdminProduct } from "../../../services/adminService";
import { RevealOnScroll } from "../../../components/common/MotionPrimitives";
import Feedback from "../_components/Feedback";

const ProductFormModal = dynamic(() => import("./ProductFormModal"));

function ProductRow({
  product,
  onEdit,
  onDelete,
  onUpdateStock,
  busyId,
}) {
  const [stockDraft, setStockDraft] = useState(String(product.stock ?? 0));
  const [confirmDelete, setConfirmDelete] = useState(false);

  const parsedStock = Math.max(0, Math.floor(Number(stockDraft) || 0));
  const stockDirty = parsedStock !== (product.stock ?? 0);

  return (
    <tr className="border-b border-[#e4e1d8] text-[12px] transition-colors hover:bg-[#f2efe8]/70">
      <td className="py-3.5 pr-4">
        <div className="flex items-center gap-3">
          <div className="h-14 w-12 shrink-0 overflow-hidden bg-[#ebe8e1]">
            {product.images?.[0] ? (
              <img
                src={product.images[0]}
                alt={product.title}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            ) : (
              <div className="grid h-full w-full place-items-center font-[var(--serif)] text-sm italic text-[#a88f67]">
                V.
              </div>
            )}
          </div>
          <div className="min-w-0">
            <strong className="block truncate font-[var(--serif)] text-[15px] font-normal text-[#252521]">
              {product.title}
            </strong>
            <span className="block text-[10px] tracking-[.06em] text-[#858177]">
              {product.sku || product.slug}
            </span>
          </div>
        </div>
      </td>
      <td className="py-3.5 pr-4 text-[11px] text-[#5e5b53]">
        {product.category || "—"}
      </td>
      <td className="py-3.5 pr-4 whitespace-nowrap">
        <strong className="font-medium text-[#252521]">
          {formatPrice(product.price)}
        </strong>
        {product.compareAt && (
          <del className="ml-2 text-[10px] text-[#928f86]">
            {formatPrice(product.compareAt)}
          </del>
        )}
      </td>
      <td className="py-3.5 pr-4">
        <div className="flex items-center gap-1.5">
          <input
            type="number"
            min="0"
            step="1"
            aria-label={`Stock quantity for ${product.title}`}
            value={stockDraft}
            onChange={(e) => setStockDraft(e.target.value)}
            className="h-8 w-20 border border-[#d5d1c8] bg-[#fbfaf7] px-2 text-center text-[11px]"
          />
          {stockDirty && (
            <button
              type="button"
              disabled={busyId === product.id}
              onClick={() => onUpdateStock(product.id, parsedStock)}
              className="grid h-8 w-8 place-items-center bg-[#173a37] text-white hover:bg-[#24534d]"
              title="Save stock quantity"
              aria-label={`Save stock quantity for ${product.title}`}
            >
              <Check size={14} />
            </button>
          )}
        </div>
      </td>
      <td className="py-3.5 pr-4">
        <div className="flex flex-wrap gap-1.5 text-[9px] tracking-[.08em] uppercase">
          <span
            className={`px-2 py-1 ${
              product.isActive
                ? "bg-[#e3ece5] text-[#285437]"
                : "bg-[#ede5e3] text-[#8f443d]"
            }`}
          >
            {product.isActive ? "Active" : "Hidden"}
          </span>
          {product.featured && (
            <span className="bg-[#ece6d8] px-2 py-1 text-[#7b6136]">
              Featured
            </span>
          )}
        </div>
      </td>
      <td className="py-3.5 text-right whitespace-nowrap">
        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            className="inline-flex h-8 items-center gap-1 border border-[#d5d1c8] px-2.5 text-[10px] text-[#252521] hover:border-[#173a37]"
            onClick={() => onEdit(product)}
          >
            <Edit3 size={13} /> Edit
          </button>
          {confirmDelete ? (
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                disabled={busyId === product.id}
                onClick={() => onDelete(product.id)}
                className="h-8 bg-[#a0544c] px-2.5 text-[10px] text-white hover:bg-[#8a453e]"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="h-8 border border-[#d5d1c8] px-2 text-[10px] text-[#5e5b53]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="inline-flex h-8 items-center gap-1 border border-[#e3cfc9] px-2.5 text-[10px] text-[#a0544c] hover:bg-[#f7ecea]"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 size={13} /> Remove
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}

export default function ProductsPanel() {
  // Shared feedback
  const [busyId, setBusyId] = useState("");
  const [bannerError, setBannerError] = useState("");
  const [bannerSuccess, setBannerSuccess] = useState("");

  const seedCategories = useCatalogStore((s) => s.seedCategories);
  // Catalog state
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [productSearch, setProductSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [productsLoading, setProductsLoading] = useState(true);

  // Product modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const loadCategories = useCallback(() => getAdminCategories()
    .then((result) => {
      setCategories(result);
      seedCategories(result.filter((item) => item.isActive).map(({ title, slug }) => ({ title, slug })));
    })
    .catch((err) => setBannerError(err?.message || "Failed to load categories.")), [seedCategories]);

  useEffect(() => { loadCategories(); }, [loadCategories]);

  const loadProducts = useCallback(async (signal) => {
    setProductsLoading(true);
    setBannerError("");
    try {
      const result = await getAdminProducts({
        search: productSearch.trim() || undefined,
        category: categoryFilter || undefined,
        limit: 100,
      }, signal);
      if (!signal?.aborted) setProducts(result.products);
    } catch (err) {
      if (!signal?.aborted) setBannerError(err?.message || "Failed to load inventory.");
    } finally {
      if (!signal?.aborted) setProductsLoading(false);
    }
  }, [productSearch, categoryFilter]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => loadProducts(controller.signal), 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [loadProducts]);

  const productStats = useMemo(() => {
    const total = products.length;
    const inStock = products.filter((p) => p.stock > 0).length;
    const outOfStock = total - inStock;
    const featured = products.filter((p) => p.featured).length;
    return { total, inStock, outOfStock, featured };
  }, [products]);

  const handleUpdateStock = async (productId, nextStock) => {
    setBusyId(productId);
    setBannerError("");
    setBannerSuccess("");
    try {
      const updated = await updateAdminProduct(productId, { stock: nextStock });
      setProducts((prev) =>
        prev.map((item) => (item.id === productId ? updated : item)),
      );
      setBannerSuccess(`Updated stock for ${updated.title} to ${updated.stock}.`);
    } catch (err) {
      setBannerError(err?.message || "Could not update stock.");
    } finally {
      setBusyId("");
    }
  };

  const handleDeleteProduct = async (productId) => {
    setBusyId(productId);
    setBannerError("");
    setBannerSuccess("");
    try {
      await deleteAdminProduct(productId);
      setProducts((prev) => prev.filter((item) => item.id !== productId));
      setBannerSuccess("Product removed from catalog.");
    } catch (err) {
      setBannerError(err?.message || "Could not delete product.");
    } finally {
      setBusyId("");
    }
  };

  const handleProductSaved = async (saved, wasEdit) => {
    setModalOpen(false);
    setEditingProduct(null);
    setBannerSuccess(
      wasEdit
        ? `Updated ${saved.title}.`
        : `Added ${saved.title} to catalog.`,
    );
    await Promise.all([loadProducts(), loadCategories()]);
  };

  return (
    <>
      <section className="section pt-2">
        <Feedback bannerError={bannerError} bannerSuccess={bannerSuccess} />
        <RevealOnScroll y={14}>
          <div className="mb-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="bg-[#efede7] p-4">
              <span className="eyebrow block">TOTAL PIECES</span>
              <strong className="mt-1 block font-[var(--serif)] text-2xl font-normal">
                {productStats.total}
              </strong>
            </div>
            <div className="bg-[#efede7] p-4">
              <span className="eyebrow block">IN STOCK</span>
              <strong className="mt-1 block font-[var(--serif)] text-2xl font-normal text-[#285437]">
                {productStats.inStock}
              </strong>
            </div>
            <div className="bg-[#efede7] p-4">
              <span className="eyebrow block">OUT OF STOCK</span>
              <strong className="mt-1 block font-[var(--serif)] text-2xl font-normal text-[#a0544c]">
                {productStats.outOfStock}
              </strong>
            </div>
            <div className="bg-[#efede7] p-4">
              <span className="eyebrow block">FEATURED</span>
              <strong className="mt-1 block font-[var(--serif)] text-2xl font-normal">
                {productStats.featured}
              </strong>
            </div>
          </div>

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex h-10 items-center gap-2 border border-[#d5d1c8] bg-[#fbfaf7] px-3 text-[11px]">
                <Search size={14} className="text-[#858177]" />
                <input
                  placeholder="Search title or description"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-48 bg-transparent outline-none"
                />
              </label>
              <select
                aria-label="Filter products by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="h-10 border border-[#d5d1c8] bg-[#fbfaf7] px-3 text-[11px]"
              >
                <option value="">All categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.title}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setModalOpen(true);
              }}
              className="button button-dark min-h-10 px-5"
            >
              <Plus size={15} /> Add product
            </button>
          </div>

          {productsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-16 animate-pulse bg-[#efede7]"
                />
              ))}
            </div>
          ) : products.length ? (
            <div className="overflow-x-auto border-t border-[#dedbd3]">
              <table className="w-full min-w-[740px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#dedbd3] text-[9px] tracking-[.14em] text-[#858177] uppercase">
                    <th className="py-3 pr-4 font-semibold">Piece</th>
                    <th className="py-3 pr-4 font-semibold">Category</th>
                    <th className="py-3 pr-4 font-semibold">Price</th>
                    <th className="py-3 pr-4 font-semibold">Stock</th>
                    <th className="py-3 pr-4 font-semibold">Status</th>
                    <th className="py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <ProductRow
                      key={`${product.id}:${product.stock}`}
                      product={product}
                      busyId={busyId}
                      onEdit={(item) => {
                        setEditingProduct(item);
                        setModalOpen(true);
                      }}
                      onDelete={handleDeleteProduct}
                      onUpdateStock={handleUpdateStock}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="border border-[#dedbd3] px-6 py-12 text-center">
              <p className="font-[var(--serif)] text-2xl">
                No products found
              </p>
              <p className="mt-2 mb-5 text-[12px] text-[#77736b]">
                Add your first piece to populate the Veyora.lux storefront.
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setModalOpen(true);
                }}
                className="button button-dark"
              >
                <Plus size={15} /> Add product
              </button>
            </div>
          )}
        </RevealOnScroll>
      </section>
      {modalOpen && (
        <ProductFormModal
          key={editingProduct?.id || "new"}
          open={modalOpen}
          editingProduct={editingProduct}
          categories={categories}
          onClose={() => {
            setModalOpen(false);
            setEditingProduct(null);
          }}
          onSaved={handleProductSaved}
        />
      )}
    </>
  );
}
