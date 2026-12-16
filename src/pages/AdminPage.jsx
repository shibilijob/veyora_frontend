import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Edit3,
  ImagePlus,
  Package,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { formatPrice } from "../utils/format";
import { useAuthStore } from "../store/useAuthStore";
import { useCatalogStore } from "../store/useCatalogStore";
import {
  blockAdminUser,
  createAdminCategory,
  createAdminProduct,
  deleteAdminCategory,
  deleteAdminCategoryImage,
  deleteAdminProduct,
  deleteAdminUploadedImage,
  getAdminCategories,
  getAdminOrders,
  getAdminProducts,
  getAdminUsers,
  unblockAdminUser,
  updateAdminCategory,
  updateAdminOrderStatus,
  updateAdminProduct,
  uploadAdminCategoryImage,
  uploadAdminProductImages,
} from "../services/adminService";
import { Breadcrumb } from "../components/commen/StorefrontPrimitives";
import { RevealOnScroll } from "../components/commen/MotionPrimitives";
import { SeoHead } from "../components/commen/SeoHead";

const ORDER_STATUSES = [
  "PROCESSING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const EMPTY_FORM = {
  title: "",
  description: "",
  price: "",
  discountPrice: "0",
  category: "",
  newCategoryName: "",
  stock: "0",
  sku: "",
  images: [],
  isFeatured: false,
  isActive: true,
};

function ProductFormModal({
  open,
  editingProduct,
  categories,
  onClose,
  onSaved,
}) {
  const [form, setForm] = useState(() =>
    editingProduct
      ? {
          title: editingProduct.title || "",
          description: editingProduct.description || "",
          price: String(editingProduct.regularPrice ?? editingProduct.price ?? ""),
          discountPrice: String(editingProduct.discountPrice ?? 0),
          category: editingProduct.categoryId || editingProduct.category || "",
          newCategoryName: "",
          stock: String(editingProduct.stock ?? 0),
          sku: editingProduct.sku || "",
          images: editingProduct.imageItems?.length
            ? editingProduct.imageItems
            : (editingProduct.images || []).map((url) => ({ url, publicId: "" })),
          isFeatured: Boolean(editingProduct.featured),
          isActive: editingProduct.isActive ?? true,
        }
      : {
          ...EMPTY_FORM,
          category: categories[0]?.id || "__new__",
        },
  );
  const [urlDraft, setUrlDraft] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  if (!open) return null;

  const isNewCategory = form.category === "__new__";

  const handleFilesSelected = async (fileList) => {
    const files = Array.from(fileList || []).filter((file) =>
      file.type.startsWith("image/")
    );
    if (!files.length) {
      setError("Please choose image files (JPG, PNG, WEBP, etc.).");
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setError("");
    try {
      const uploaded = await uploadAdminProductImages(files, (evt) => {
        if (evt.total) {
          setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      });
      setForm((prev) => ({
        ...prev,
        images: [
          ...prev.images,
          ...uploaded.map((item) => ({
            url: item.url,
            publicId: item.publicId || "",
            isNewUpload: true,
          })),
        ],
      }));
    } catch (err) {
      setError(err?.message || "Image upload failed.");
    } finally {
      setUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const addImageByUrl = () => {
    const trimmed = urlDraft.trim();
    if (!trimmed) return;
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, { url: trimmed, publicId: "" }],
    }));
    setUrlDraft("");
  };

  const removeImageAt = async (idx) => {
    const target = form.images[idx];
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
    if (target?.isNewUpload && target.publicId) {
      deleteAdminUploadedImage(target.publicId).catch(() => {});
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.reportValidity()) return;
    if (uploading) {
      setError("Please wait for image upload to finish.");
      return;
    }

    const priceNum = Number(form.price);
    const discountNum = Number(form.discountPrice || 0);
    const stockNum = Math.max(0, Math.floor(Number(form.stock)));

    if (discountNum > priceNum) {
      setError("Discount price cannot be higher than regular price.");
      return;
    }

    const categoryValue = isNewCategory
      ? form.newCategoryName.trim()
      : form.category;

    if (!categoryValue) {
      setError("Please select or enter a category.");
      return;
    }

    const imagesPayload = form.images
      .filter((img) => img?.url?.trim())
      .map((img) => ({
        url: img.url.trim(),
        ...(img.publicId ? { publicId: img.publicId } : {}),
      }));

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      price: priceNum,
      discountPrice: discountNum,
      category: categoryValue,
      stock: stockNum,
      images: imagesPayload,
      isFeatured: form.isFeatured,
      isActive: form.isActive,
    };

    if (form.sku.trim()) {
      payload.sku = form.sku.trim();
    }

    setBusy(true);
    setError("");
    try {
      const saved = editingProduct
        ? await updateAdminProduct(editingProduct.id, payload)
        : await createAdminProduct(payload);
      onSaved(saved, Boolean(editingProduct));
    } catch (err) {
      setError(err?.message || "Could not save product.");
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1515118c] p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-[640px] overflow-y-auto border border-[#dedbd3] bg-[#f7f5f0] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-product-modal-title"
      >
        <div className="mb-6 flex items-center justify-between border-b border-[#dedbd3] pb-4">
          <div>
            <p className="eyebrow mb-1">
              {editingProduct ? "EDIT PIECE" : "NEW PIECE"}
            </p>
            <h2
              id="admin-product-modal-title"
              className="font-[var(--serif)] text-2xl font-normal"
            >
              {editingProduct ? editingProduct.title : "Add a product"}
            </h2>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close product modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="flex flex-col gap-1.5 text-[11px] text-[#5e5b53]">
            Product title
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Nocturne Eau de Parfum"
              className="h-11 border border-[#d5d1c8] bg-[#fbfaf7] px-3 text-[12px] text-[#252521]"
            />
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-[11px] text-[#5e5b53]">
              Category
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="h-11 border border-[#d5d1c8] bg-[#fbfaf7] px-3 text-[12px] text-[#252521]"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.title}
                  </option>
                ))}
                <option value="__new__">+ Create new category</option>
              </select>
            </label>

            {isNewCategory ? (
              <label className="flex flex-col gap-1.5 text-[11px] text-[#5e5b53]">
                New category name
                <input
                  required
                  value={form.newCategoryName}
                  onChange={(e) =>
                    setForm({ ...form, newCategoryName: e.target.value })
                  }
                  placeholder="e.g. Perfumes"
                  className="h-11 border border-[#d5d1c8] bg-[#fbfaf7] px-3 text-[12px] text-[#252521]"
                />
              </label>
            ) : (
              <label className="flex flex-col gap-1.5 text-[11px] text-[#5e5b53]">
                SKU (optional)
                <input
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  placeholder="Auto-generated if empty"
                  className="h-11 border border-[#d5d1c8] bg-[#fbfaf7] px-3 text-[12px] text-[#252521]"
                />
              </label>
            )}
          </div>

          {isNewCategory && (
            <label className="flex flex-col gap-1.5 text-[11px] text-[#5e5b53]">
              SKU (optional)
              <input
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                placeholder="Auto-generated if empty"
                className="h-11 border border-[#d5d1c8] bg-[#fbfaf7] px-3 text-[12px] text-[#252521]"
              />
            </label>
          )}

          <label className="flex flex-col gap-1.5 text-[11px] text-[#5e5b53]">
            Description
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Describe notes, materials, and silhouette..."
              className="border border-[#d5d1c8] bg-[#fbfaf7] p-3 text-[12px] text-[#252521]"
            />
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="flex flex-col gap-1.5 text-[11px] text-[#5e5b53]">
              Price (INR ₹)
              <input
                required
                type="number"
                min="0"
                step="1"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="h-11 border border-[#d5d1c8] bg-[#fbfaf7] px-3 text-[12px] text-[#252521]"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-[11px] text-[#5e5b53]">
              Discount price (₹)
              <input
                type="number"
                min="0"
                step="1"
                value={form.discountPrice}
                onChange={(e) =>
                  setForm({ ...form, discountPrice: e.target.value })
                }
                placeholder="0 for none"
                className="h-11 border border-[#d5d1c8] bg-[#fbfaf7] px-3 text-[12px] text-[#252521]"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-[11px] text-[#5e5b53]">
              Stock quantity
              <input
                required
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="h-11 border border-[#d5d1c8] bg-[#fbfaf7] px-3 text-[12px] text-[#252521]"
              />
            </label>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-[#5e5b53]">
                Product images (Cloudinary)
              </span>
              <span className="text-[10px] text-[#858177]">
                Max 5 MB each · up to 8 at once
              </span>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                if (e.dataTransfer?.files?.length) {
                  handleFilesSelected(e.dataTransfer.files);
                }
              }}
              className={`border border-dashed p-5 text-center transition-colors ${
                dragActive
                  ? "border-[#389fa4] bg-[#ebf4f4]"
                  : "border-[#c7c2b6] bg-[#fbfaf7]"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                id="admin-product-image-upload"
                onChange={(e) => handleFilesSelected(e.target.files)}
                disabled={uploading}
              />
              <ImagePlus
                size={22}
                className="mx-auto mb-2 text-[#389fa4]"
                aria-hidden="true"
              />
              <p className="text-[11px] text-[#45433d]">
                Upload from computer or mobile photo library
              </p>
              <label
                htmlFor="admin-product-image-upload"
                className={`button button-dark mt-3 inline-flex min-h-9 cursor-pointer px-4 text-[9px] ${
                  uploading ? "pointer-events-none opacity-60" : ""
                }`}
              >
                <Upload size={13} />
                {uploading
                  ? `Uploading${uploadProgress ? ` ${uploadProgress}%` : "…"}`
                  : "Choose images"}
              </label>
            </div>

            {form.images.length > 0 && (
              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                {form.images.map((img, idx) => (
                  <div
                    key={`${img.url}-${idx}`}
                    className="group relative aspect-square overflow-hidden border border-[#dedbd3] bg-[#ebe8e1]"
                  >
                    <img
                      src={img.url}
                      alt={`Product upload ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    {idx === 0 && (
                      <span className="absolute bottom-1 left-1 bg-[#173a37]/85 px-1.5 py-0.5 text-[8px] tracking-[.08em] text-white uppercase">
                        Cover
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeImageAt(idx)}
                      aria-label={`Remove image ${idx + 1}`}
                      className="absolute top-1 right-1 grid h-6 w-6 place-items-center rounded-full bg-[#151511]/80 text-white hover:bg-[#a0544c]"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2">
              <input
                type="url"
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addImageByUrl();
                  }
                }}
                placeholder="Or paste an image URL (https://...)"
                className="h-10 min-w-0 flex-1 border border-[#d5d1c8] bg-[#fbfaf7] px-3 text-[11px] text-[#252521]"
              />
              <button
                type="button"
                onClick={addImageByUrl}
                className="button button-outline min-h-10 px-4 text-[9px]"
              >
                Add URL
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 border-t border-[#dedbd3] pt-4 text-[11px] text-[#45433d]">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) =>
                  setForm({ ...form, isFeatured: e.target.checked })
                }
                className="h-4 w-4 accent-[#173a37]"
              />
              Featured piece
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm({ ...form, isActive: e.target.checked })
                }
                className="h-4 w-4 accent-[#173a37]"
              />
              Active in storefront
            </label>
          </div>

          {error && (
            <p className="feedback" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              className="button button-outline min-h-10 px-5"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy || uploading}
              className="button button-dark min-h-10 px-6"
            >
              {busy
                ? "Saving…"
                : editingProduct
                  ? "Save changes"
                  : "Create product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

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

function CategoryFormModal({ open, editingCategory, onClose, onSaved }) {
  const [form, setForm] = useState(() =>
    editingCategory
      ? {
          name: editingCategory.name || "",
          description: editingCategory.description || "",
          image: editingCategory.image
            ? {
                url: editingCategory.image,
                publicId: editingCategory.imagePublicId || "",
                isNewUpload: false,
              }
            : null,
          isActive: editingCategory.isActive ?? true,
        }
      : {
          name: "",
          description: "",
          image: null,
          isActive: true,
        },
  );
  const [urlDraft, setUrlDraft] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  if (!open) return null;

  const handleFileSelected = async (fileList) => {
    const file = Array.from(fileList || []).find((item) =>
      item.type.startsWith("image/"),
    );
    if (!file) {
      setError("Please select an image file (JPG, PNG, WEBP, etc.).");
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setError("");
    try {
      const uploaded = await uploadAdminCategoryImage(file, (evt) => {
        if (evt.total) {
          setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      });
      const previousNew = form.image?.isNewUpload ? form.image.publicId : "";
      setForm((prev) => ({
        ...prev,
        image: {
          url: uploaded.url,
          publicId: uploaded.publicId || "",
          isNewUpload: true,
        },
      }));
      if (previousNew) {
        deleteAdminCategoryImage(previousNew).catch(() => {});
      }
    } catch (err) {
      setError(err?.message || "Category image upload failed.");
    } finally {
      setUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemoveImage = () => {
    const current = form.image;
    setForm((prev) => ({ ...prev, image: null }));
    if (current?.isNewUpload && current.publicId) {
      deleteAdminCategoryImage(current.publicId).catch(() => {});
    }
  };

  const applyUrlDraft = () => {
    const trimmed = urlDraft.trim();
    if (!trimmed) return;
    const previousNew = form.image?.isNewUpload ? form.image.publicId : "";
    setForm((prev) => ({
      ...prev,
      image: { url: trimmed, publicId: "", isNewUpload: false },
    }));
    setUrlDraft("");
    if (previousNew) {
      deleteAdminCategoryImage(previousNew).catch(() => {});
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.reportValidity()) return;
    if (uploading) {
      setError("Please wait for the category image upload to finish.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      image: form.image?.url
        ? {
            url: form.image.url,
            publicId: form.image.publicId || "",
          }
        : { url: "", publicId: "" },
      isActive: form.isActive,
    };

    setBusy(true);
    setError("");
    try {
      const saved = editingCategory
        ? await updateAdminCategory(editingCategory.id, payload)
        : await createAdminCategory(payload);
      onSaved(saved, Boolean(editingCategory));
    } catch (err) {
      setError(err?.message || "Could not save category.");
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1515118c] p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-[560px] overflow-y-auto border border-[#dedbd3] bg-[#f7f5f0] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-category-modal-title"
      >
        <div className="mb-6 flex items-center justify-between border-b border-[#dedbd3] pb-4">
          <div>
            <p className="eyebrow mb-1">
              {editingCategory ? "EDIT CATEGORY" : "NEW CATEGORY"}
            </p>
            <h2
              id="admin-category-modal-title"
              className="font-[var(--serif)] text-2xl font-normal"
            >
              {editingCategory ? editingCategory.name : "Add a category"}
            </h2>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close category modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="flex flex-col gap-1.5 text-[11px] text-[#5e5b53]">
            Category name
            <input
              required
              minLength="2"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Perfumes"
              className="h-11 border border-[#d5d1c8] bg-[#fbfaf7] px-3 text-[12px] text-[#252521]"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-[11px] text-[#5e5b53]">
            Description
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Short editorial description shown in the storefront banner..."
              className="border border-[#d5d1c8] bg-[#fbfaf7] p-3 text-[12px] text-[#252521]"
            />
          </label>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-[#5e5b53]">
                Category image (shown on storefront)
              </span>
              <span className="text-[10px] text-[#858177]">Max 5 MB</span>
            </div>

            {form.image?.url ? (
              <div className="relative overflow-hidden border border-[#dedbd3] bg-[#ebe8e1]">
                <img
                  src={form.image.url}
                  alt={form.name || "Category preview"}
                  className="h-48 w-full object-cover"
                />
                <div className="flex items-center justify-between border-t border-[#dedbd3] bg-[#fbfaf7] px-3 py-2">
                  <span className="truncate text-[10px] text-[#6d695f]">
                    {form.image.publicId
                      ? "Stored in Cloudinary"
                      : "External image URL"}
                  </span>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="inline-flex items-center gap-1 text-[10px] text-[#a0544c] hover:underline"
                  >
                    <Trash2 size={12} /> Delete image
                  </button>
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  if (e.dataTransfer?.files?.length) {
                    handleFileSelected(e.dataTransfer.files);
                  }
                }}
                className={`border border-dashed p-5 text-center transition-colors ${
                  dragActive
                    ? "border-[#389fa4] bg-[#ebf4f4]"
                    : "border-[#c7c2b6] bg-[#fbfaf7]"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  id="admin-category-image-upload"
                  onChange={(e) => handleFileSelected(e.target.files)}
                  disabled={uploading}
                />
                <ImagePlus
                  size={22}
                  className="mx-auto mb-2 text-[#389fa4]"
                  aria-hidden="true"
                />
                <p className="text-[11px] text-[#45433d]">
                  Upload category image from computer or phone
                </p>
                <label
                  htmlFor="admin-category-image-upload"
                  className={`button button-dark mt-3 inline-flex min-h-9 cursor-pointer px-4 text-[9px] ${
                    uploading ? "pointer-events-none opacity-60" : ""
                  }`}
                >
                  <Upload size={13} />
                  {uploading
                    ? `Uploading${uploadProgress ? ` ${uploadProgress}%` : "…"}`
                    : "Choose image"}
                </label>
              </div>
            )}

            <div className="flex items-center gap-2">
              <input
                type="url"
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    applyUrlDraft();
                  }
                }}
                placeholder="Or paste an image URL (https://...)"
                className="h-10 min-w-0 flex-1 border border-[#d5d1c8] bg-[#fbfaf7] px-3 text-[11px] text-[#252521]"
              />
              <button
                type="button"
                onClick={applyUrlDraft}
                className="button button-outline min-h-10 px-4 text-[9px]"
              >
                Use URL
              </button>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 border-t border-[#dedbd3] pt-4 text-[11px] text-[#45433d]">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) =>
                setForm({ ...form, isActive: e.target.checked })
              }
              className="h-4 w-4 accent-[#173a37]"
            />
            Active in storefront
          </label>

          {error && (
            <p className="feedback" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              className="button button-outline min-h-10 px-5"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy || uploading}
              className="button button-dark min-h-10 px-6"
            >
              {busy
                ? "Saving…"
                : editingCategory
                  ? "Save category"
                  : "Create category"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CategoryRow({
  category,
  busyId,
  onEdit,
  onClearImage,
  onDelete,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <tr className="border-b border-[#e4e1d8] text-[12px] transition-colors hover:bg-[#f2efe8]/70">
      <td className="py-3.5 pr-4">
        <div className="flex items-center gap-3">
          <div className="h-14 w-12 shrink-0 overflow-hidden bg-[#ebe8e1]">
            {category.image ? (
              <img
                src={category.image}
                alt={category.name}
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
              {category.name}
            </strong>
            <span className="block text-[10px] tracking-[.06em] text-[#858177]">
              /{category.slug}
            </span>
          </div>
        </div>
      </td>
      <td className="max-w-[280px] py-3.5 pr-4 text-[11px] text-[#5e5b53]">
        <span className="line-clamp-2">
          {category.description || "No description yet"}
        </span>
      </td>
      <td className="py-3.5 pr-4">
        {category.image ? (
          <span className="bg-[#e3ece5] px-2 py-1 text-[9px] tracking-[.08em] text-[#285437] uppercase">
            Has image
          </span>
        ) : (
          <span className="bg-[#ede5e3] px-2 py-1 text-[9px] tracking-[.08em] text-[#8f443d] uppercase">
            No image
          </span>
        )}
      </td>
      <td className="py-3.5 pr-4">
        <span
          className={`px-2 py-1 text-[9px] tracking-[.08em] uppercase ${
            category.isActive
              ? "bg-[#e3ece5] text-[#285437]"
              : "bg-[#ede5e3] text-[#8f443d]"
          }`}
        >
          {category.isActive ? "Active" : "Hidden"}
        </span>
      </td>
      <td className="py-3.5 text-right whitespace-nowrap">
        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            className="inline-flex h-8 items-center gap-1 border border-[#d5d1c8] px-2.5 text-[10px] text-[#252521] hover:border-[#173a37]"
            onClick={() => onEdit(category)}
          >
            <Edit3 size={13} /> Edit
          </button>
          {category.image && (
            <button
              type="button"
              disabled={busyId === category.id}
              className="inline-flex h-8 items-center gap-1 border border-[#e3cfc9] px-2.5 text-[10px] text-[#8f443d] hover:bg-[#f7ecea]"
              onClick={() => onClearImage(category)}
            >
              <X size={13} /> Delete image
            </button>
          )}
          {confirmDelete ? (
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                disabled={busyId === category.id}
                onClick={() => onDelete(category.id)}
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

export function AdminPage() {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const initialized = useAuthStore((s) => s.initialized);
  const fetchCategories = useCatalogStore((s) => s.fetchCategories);

  const [tab, setTab] = useState("products");

  // Catalog state
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [productSearch, setProductSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [productsLoading, setProductsLoading] = useState(false);

  // Category tab state
  const [categorySearch, setCategorySearch] = useState("");
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  // Product modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  // Users state
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState("");
  const [userStatusFilter, setUserStatusFilter] = useState("all");
  const [usersLoading, setUsersLoading] = useState(false);

  // Orders state
  const [orders, setOrders] = useState([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState("");
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Shared feedback
  const [busyId, setBusyId] = useState("");
  const [bannerError, setBannerError] = useState("");
  const [bannerSuccess, setBannerSuccess] = useState("");

  const isAdmin = isAuthenticated && user?.role === "admin";

  const loadProductsAndCategories = useCallback(async () => {
    setProductsLoading(true);
    setBannerError("");
    try {
      const [prodRes, catRes] = await Promise.all([
        getAdminProducts({
          search: productSearch.trim() || undefined,
          category: categoryFilter || undefined,
          limit: 100,
        }),
        getAdminCategories(),
      ]);
      setProducts(prodRes.products);
      setCategories(catRes);
    } catch (err) {
      setBannerError(err?.message || "Failed to load inventory.");
    } finally {
      setProductsLoading(false);
    }
  }, [productSearch, categoryFilter]);

  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    setBannerError("");
    try {
      const data = await getAdminUsers({
        search: userSearch.trim() || undefined,
        status: userStatusFilter === "all" ? undefined : userStatusFilter,
      });
      setUsers(data);
    } catch (err) {
      setBannerError(err?.message || "Failed to load users.");
    } finally {
      setUsersLoading(false);
    }
  }, [userSearch, userStatusFilter]);

  useEffect(() => {
    if (!isAdmin) return;
    if (tab === "products") {
      const timer = setTimeout(() => {
        loadProductsAndCategories();
      }, 200);
      return () => clearTimeout(timer);
    }
    if (tab === "categories") {
      let active = true;
      getAdminCategories()
        .then((catRes) => {
          if (active) {
            setCategories(catRes);
            setBannerError("");
          }
        })
        .catch((err) => {
          if (active) setBannerError(err?.message || "Failed to load categories.");
        })
        .finally(() => {
          if (active) setCategoriesLoading(false);
        });
      return () => {
        active = false;
      };
    }
    if (tab === "users") {
      const timer = setTimeout(() => {
        loadUsers();
      }, 200);
      return () => clearTimeout(timer);
    }
    if (tab === "orders") {
      let active = true;
      getAdminOrders({
        status: orderStatusFilter || undefined,
        limit: 50,
      })
        .then((res) => {
          if (active) {
            setOrders(res.orders);
            setBannerError("");
          }
        })
        .catch((err) => {
          if (active) setBannerError(err?.message || "Failed to load orders.");
        })
        .finally(() => {
          if (active) setOrdersLoading(false);
        });
      return () => {
        active = false;
      };
    }
  }, [isAdmin, tab, loadProductsAndCategories, loadUsers, orderStatusFilter]);

  const productStats = useMemo(() => {
    const total = products.length;
    const inStock = products.filter((p) => p.stock > 0).length;
    const outOfStock = total - inStock;
    const featured = products.filter((p) => p.featured).length;
    return { total, inStock, outOfStock, featured };
  }, [products]);

  const userStats = useMemo(() => {
    const total = users.length;
    const blocked = users.filter((u) => u.isBlocked).length;
    const active = total - blocked;
    return { total, active, blocked };
  }, [users]);

  const categoryStats = useMemo(() => {
    const total = categories.length;
    const active = categories.filter((c) => c.isActive).length;
    const withImage = categories.filter((c) => Boolean(c.image)).length;
    return { total, active, hidden: total - active, withImage };
  }, [categories]);

  const filteredCategories = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        (c.description || "").toLowerCase().includes(q),
    );
  }, [categories, categorySearch]);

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
    await Promise.all([loadProductsAndCategories(), fetchCategories(true)]);
  };

  const handleCategorySaved = async (saved, wasEdit) => {
    setCategoryModalOpen(false);
    setEditingCategory(null);
    setBannerSuccess(
      wasEdit
        ? `Updated category ${saved.name}.`
        : `Added category ${saved.name}.`,
    );
    const updatedCats = await getAdminCategories();
    setCategories(updatedCats);
    await fetchCategories(true);
  };

  const handleClearCategoryImage = async (cat) => {
    setBusyId(cat.id);
    setBannerError("");
    setBannerSuccess("");
    try {
      const updated = await updateAdminCategory(cat.id, {
        image: { url: "", publicId: "" },
      });
      setCategories((prev) =>
        prev.map((item) => (item.id === cat.id ? updated : item)),
      );
      setBannerSuccess(`Removed image for ${cat.name}.`);
      await fetchCategories(true);
    } catch (err) {
      setBannerError(err?.message || "Could not remove category image.");
    } finally {
      setBusyId("");
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    setBusyId(categoryId);
    setBannerError("");
    setBannerSuccess("");
    try {
      await deleteAdminCategory(categoryId);
      setCategories((prev) => prev.filter((item) => item.id !== categoryId));
      setBannerSuccess("Category deleted.");
      await fetchCategories(true);
    } catch (err) {
      setBannerError(err?.message || "Could not delete category.");
    } finally {
      setBusyId("");
    }
  };

  const handleToggleBlock = async (targetUser) => {
    setBusyId(targetUser.id);
    setBannerError("");
    setBannerSuccess("");
    try {
      const updated = targetUser.isBlocked
        ? await unblockAdminUser(targetUser.id)
        : await blockAdminUser(targetUser.id);
      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? updated : u)),
      );
      setBannerSuccess(
        updated.isBlocked
          ? `${updated.name} has been blocked.`
          : `${updated.name} has been unblocked.`,
      );
    } catch (err) {
      setBannerError(err?.message || "Could not update user status.");
    } finally {
      setBusyId("");
    }
  };

  const handleOrderStatus = async (orderId, nextStatus) => {
    setBusyId(orderId);
    setBannerError("");
    setBannerSuccess("");
    try {
      const updated = await updateAdminOrderStatus(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? updated : o)),
      );
      setBannerSuccess(
        `Order #${orderId.slice(-8).toUpperCase()} updated to ${updated.orderStatus}.`,
      );
    } catch (err) {
      setBannerError(err?.message || "Could not update order status.");
    } finally {
      setBusyId("");
    }
  };

  if (!initialized) {
    return (
      <>
        <SeoHead title="Admin Studio" noindex />
        <div className="simple-head">
          <p className="eyebrow">VEYORA.LUX STUDIO</p>
          <h1>
            Checking <em>access…</em>
          </h1>
        </div>
      </>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <SeoHead title="Admin Sign In" noindex />
        <div className="simple-head">
          <Breadcrumb items={[{ label: "Admin" }]} />
          <p className="eyebrow">ADMINISTRATION</p>
          <h1>
            Sign in to <em>continue.</em>
          </h1>
          <p>Administrator credentials are required to manage products and users.</p>
        </div>
        <section className="section pt-0">
          <Link className="button button-dark" to="/login?redirect=/admin">
            Sign in <ArrowRight size={15} />
          </Link>
        </section>
      </>
    );
  }

  if (!isAdmin) {
    return (
      <>
        <SeoHead title="Access Restricted" noindex />
        <div className="simple-head">
          <Breadcrumb items={[{ label: "Admin" }]} />
          <p className="eyebrow">403 · RESTRICTED</p>
          <h1>
            Admin access <em>required.</em>
          </h1>
          <p>
            Signed in as {user?.email}. Only administrator accounts can manage
            catalog inventory and user access.
          </p>
        </div>
        <section className="section flex flex-wrap gap-4 pt-0">
          <Link className="button button-dark" to="/">
            Return home <ArrowRight size={15} />
          </Link>
          <Link className="button button-outline" to="/account">
            My account
          </Link>
        </section>
      </>
    );
  }

  return (
    <>
      <SeoHead title="Admin Studio" noindex />
      <div className="simple-head pb-6">
        <Breadcrumb items={[{ label: "Admin studio" }]} />
        <p className="eyebrow">VEYORA.LUX STUDIO</p>
        <h1>
          Store <em>administration.</em>
        </h1>
        <p>
          Manage products, stock quantities, customer access, and orders.
        </p>

        <div className="mt-7 flex flex-wrap gap-2 border-b border-[#dedbd3]">
          <button
            type="button"
            onClick={() => {
              setTab("products");
              setBannerError("");
              setBannerSuccess("");
            }}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-[11px] tracking-[.1em] uppercase transition-colors ${
              tab === "products"
                ? "border-[#173a37] font-medium text-[#173a37]"
                : "border-transparent text-[#77736b] hover:text-[#252521]"
            }`}
          >
            <Package size={15} /> Products &amp; Stock
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("categories");
              setCategoriesLoading(true);
              setBannerError("");
              setBannerSuccess("");
            }}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-[11px] tracking-[.1em] uppercase transition-colors ${
              tab === "categories"
                ? "border-[#173a37] font-medium text-[#173a37]"
                : "border-transparent text-[#77736b] hover:text-[#252521]"
            }`}
          >
            <Tag size={15} /> Categories
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("users");
              setBannerError("");
              setBannerSuccess("");
            }}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-[11px] tracking-[.1em] uppercase transition-colors ${
              tab === "users"
                ? "border-[#173a37] font-medium text-[#173a37]"
                : "border-transparent text-[#77736b] hover:text-[#252521]"
            }`}
          >
            <Users size={15} /> Users
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("orders");
              setOrdersLoading(true);
              setBannerError("");
              setBannerSuccess("");
            }}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-[11px] tracking-[.1em] uppercase transition-colors ${
              tab === "orders"
                ? "border-[#173a37] font-medium text-[#173a37]"
                : "border-transparent text-[#77736b] hover:text-[#252521]"
            }`}
          >
            <ShoppingBag size={15} /> Orders
          </button>
        </div>
      </div>

      <section className="section pt-2">
        {bannerError && (
          <div
            className="mb-5 border border-[#d6aca6] bg-[#f7ecea] px-4 py-3 text-[11px] text-[#8f3f36]"
            role="alert"
          >
            {bannerError}
          </div>
        )}
        {bannerSuccess && (
          <div
            className="mb-5 border border-[#b4cbb9] bg-[#ebf2ec] px-4 py-3 text-[11px] text-[#285437]"
            role="status"
          >
            {bannerSuccess}
          </div>
        )}

        {tab === "products" && (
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
        )}

        {tab === "categories" && (
          <RevealOnScroll y={14}>
            <div className="mb-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="bg-[#efede7] p-4">
                <span className="eyebrow block">TOTAL CATEGORIES</span>
                <strong className="mt-1 block font-[var(--serif)] text-2xl font-normal">
                  {categoryStats.total}
                </strong>
              </div>
              <div className="bg-[#efede7] p-4">
                <span className="eyebrow block">ACTIVE</span>
                <strong className="mt-1 block font-[var(--serif)] text-2xl font-normal text-[#285437]">
                  {categoryStats.active}
                </strong>
              </div>
              <div className="bg-[#efede7] p-4">
                <span className="eyebrow block">WITH IMAGE</span>
                <strong className="mt-1 block font-[var(--serif)] text-2xl font-normal">
                  {categoryStats.withImage}
                </strong>
              </div>
              <div className="bg-[#efede7] p-4">
                <span className="eyebrow block">HIDDEN</span>
                <strong className="mt-1 block font-[var(--serif)] text-2xl font-normal text-[#a0544c]">
                  {categoryStats.hidden}
                </strong>
              </div>
            </div>

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <label className="flex h-10 items-center gap-2 border border-[#d5d1c8] bg-[#fbfaf7] px-3 text-[11px]">
                <Search size={14} className="text-[#858177]" />
                <input
                  placeholder="Search categories"
                  value={categorySearch}
                  onChange={(e) => setCategorySearch(e.target.value)}
                  className="w-52 bg-transparent outline-none"
                />
              </label>
              <button
                type="button"
                onClick={() => {
                  setEditingCategory(null);
                  setCategoryModalOpen(true);
                }}
                className="button button-dark min-h-10 px-5"
              >
                <Plus size={15} /> Add category
              </button>
            </div>

            {categoriesLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-16 animate-pulse bg-[#efede7]"
                  />
                ))}
              </div>
            ) : filteredCategories.length ? (
              <div className="overflow-x-auto border-t border-[#dedbd3]">
                <table className="w-full min-w-[740px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#dedbd3] text-[9px] tracking-[.14em] text-[#858177] uppercase">
                      <th className="py-3 pr-4 font-semibold">Category</th>
                      <th className="py-3 pr-4 font-semibold">Description</th>
                      <th className="py-3 pr-4 font-semibold">Image</th>
                      <th className="py-3 pr-4 font-semibold">Status</th>
                      <th className="py-3 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCategories.map((cat) => (
                      <CategoryRow
                        key={cat.id}
                        category={cat}
                        busyId={busyId}
                        onEdit={(item) => {
                          setEditingCategory(item);
                          setCategoryModalOpen(true);
                        }}
                        onClearImage={handleClearCategoryImage}
                        onDelete={handleDeleteCategory}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="border border-[#dedbd3] px-6 py-12 text-center">
                <p className="font-[var(--serif)] text-2xl">
                  No categories found
                </p>
                <p className="mt-2 mb-5 text-[12px] text-[#77736b]">
                  Create categories and upload cover images for the storefront.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEditingCategory(null);
                    setCategoryModalOpen(true);
                  }}
                  className="button button-dark"
                >
                  <Plus size={15} /> Add category
                </button>
              </div>
            )}
          </RevealOnScroll>
        )}

        {tab === "users" && (
          <RevealOnScroll y={14}>
            <div className="mb-7 grid grid-cols-3 gap-3">
              <div className="bg-[#efede7] p-4">
                <span className="eyebrow block">TOTAL ACCOUNTS</span>
                <strong className="mt-1 block font-[var(--serif)] text-2xl font-normal">
                  {userStats.total}
                </strong>
              </div>
              <div className="bg-[#efede7] p-4">
                <span className="eyebrow block">ACTIVE</span>
                <strong className="mt-1 block font-[var(--serif)] text-2xl font-normal text-[#285437]">
                  {userStats.active}
                </strong>
              </div>
              <div className="bg-[#efede7] p-4">
                <span className="eyebrow block">BLOCKED</span>
                <strong className="mt-1 block font-[var(--serif)] text-2xl font-normal text-[#a0544c]">
                  {userStats.blocked}
                </strong>
              </div>
            </div>

            <div className="mb-6 flex flex-wrap items-center gap-3">
              <label className="flex h-10 items-center gap-2 border border-[#d5d1c8] bg-[#fbfaf7] px-3 text-[11px]">
                <Search size={14} className="text-[#858177]" />
                <input
                  placeholder="Search name or email"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-56 bg-transparent outline-none"
                />
              </label>
              <select
                aria-label="Filter users by status"
                value={userStatusFilter}
                onChange={(e) => setUserStatusFilter(e.target.value)}
                className="h-10 border border-[#d5d1c8] bg-[#fbfaf7] px-3 text-[11px]"
              >
                <option value="all">All accounts</option>
                <option value="active">Active only</option>
                <option value="blocked">Blocked only</option>
              </select>
            </div>

            {usersLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-16 animate-pulse bg-[#efede7]"
                  />
                ))}
              </div>
            ) : users.length ? (
              <div className="overflow-x-auto border-t border-[#dedbd3]">
                <table className="w-full min-w-[700px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#dedbd3] text-[9px] tracking-[.14em] text-[#858177] uppercase">
                      <th className="py-3 pr-4 font-semibold">User</th>
                      <th className="py-3 pr-4 font-semibold">Phone</th>
                      <th className="py-3 pr-4 font-semibold">Role</th>
                      <th className="py-3 pr-4 font-semibold">Joined</th>
                      <th className="py-3 pr-4 font-semibold">Status</th>
                      <th className="py-3 text-right font-semibold">Access</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => {
                      const isSelf = u.id === user?.id;
                      return (
                        <tr
                          key={u.id}
                          className="border-b border-[#e4e1d8] text-[12px]"
                        >
                          <td className="py-3.5 pr-4">
                            <strong className="block font-medium text-[#252521]">
                              {u.name}
                            </strong>
                            <span className="text-[11px] text-[#77736b]">
                              {u.email}
                            </span>
                          </td>
                          <td className="py-3.5 pr-4 text-[11px] text-[#5e5b53]">
                            {u.phone || "—"}
                          </td>
                          <td className="py-3.5 pr-4">
                            <span className="bg-[#efede7] px-2 py-1 text-[9px] tracking-[.1em] uppercase">
                              {u.role}
                            </span>
                          </td>
                          <td className="py-3.5 pr-4 text-[11px] text-[#5e5b53]">
                            {u.createdAt
                              ? new Date(u.createdAt).toLocaleDateString(
                                  "en-IN",
                                )
                              : "—"}
                          </td>
                          <td className="py-3.5 pr-4">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-1 text-[9px] tracking-[.08em] uppercase ${
                                u.isBlocked
                                  ? "bg-[#ede5e3] text-[#8f443d]"
                                  : "bg-[#e3ece5] text-[#285437]"
                              }`}
                            >
                              {u.isBlocked ? (
                                <>
                                  <ShieldAlert size={11} /> Blocked
                                </>
                              ) : (
                                <>
                                  <ShieldCheck size={11} /> Active
                                </>
                              )}
                            </span>
                          </td>
                          <td className="py-3.5 text-right">
                            <button
                              type="button"
                              disabled={isSelf || busyId === u.id}
                              onClick={() => handleToggleBlock(u)}
                              className={`inline-flex h-8 items-center gap-1.5 px-3 text-[10px] tracking-[.08em] uppercase disabled:cursor-not-allowed disabled:opacity-45 ${
                                u.isBlocked
                                  ? "border border-[#285437] text-[#285437] hover:bg-[#e3ece5]"
                                  : "border border-[#a0544c] text-[#a0544c] hover:bg-[#f7ecea]"
                              }`}
                            >
                              {isSelf
                                ? "Current admin"
                                : busyId === u.id
                                  ? "Updating…"
                                  : u.isBlocked
                                    ? "Unblock"
                                    : "Block"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="border border-[#dedbd3] px-6 py-12 text-center">
                <p className="font-[var(--serif)] text-2xl">
                  No matching users
                </p>
              </div>
            )}
          </RevealOnScroll>
        )}

        {tab === "orders" && (
          <RevealOnScroll y={14}>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <select
                aria-label="Filter orders by status"
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="h-10 border border-[#d5d1c8] bg-[#fbfaf7] px-3 text-[11px]"
              >
                <option value="">All order statuses</option>
                {ORDER_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {ordersLoading ? (
              <div className="space-y-3">
                {[1, 2].map((n) => (
                  <div
                    key={n}
                    className="h-16 animate-pulse bg-[#efede7]"
                  />
                ))}
              </div>
            ) : orders.length ? (
              <div className="overflow-x-auto border-t border-[#dedbd3]">
                <table className="w-full min-w-[720px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#dedbd3] text-[9px] tracking-[.14em] text-[#858177] uppercase">
                      <th className="py-3 pr-4 font-semibold">Order</th>
                      <th className="py-3 pr-4 font-semibold">Customer</th>
                      <th className="py-3 pr-4 font-semibold">Items</th>
                      <th className="py-3 pr-4 font-semibold">Total</th>
                      <th className="py-3 text-right font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr
                        key={order._id}
                        className="border-b border-[#e4e1d8] text-[12px]"
                      >
                        <td className="py-3.5 pr-4">
                          <strong className="block font-medium">
                            #{order._id.slice(-8).toUpperCase()}
                          </strong>
                          <span className="text-[10px] text-[#77736b]">
                            {new Date(order.createdAt).toLocaleDateString(
                              "en-IN",
                            )}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4 text-[11px] text-[#5e5b53]">
                          <strong className="block text-[#252521]">
                            {order.shippingAddress?.fullName || "Customer"}
                          </strong>
                          <span>
                            {order.shippingAddress?.city},{" "}
                            {order.shippingAddress?.state}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4 text-[11px] text-[#5e5b53]">
                          {order.orderItems?.length || 0} line(s)
                        </td>
                        <td className="py-3.5 pr-4 font-medium">
                          {formatPrice(order.totalAmount)}
                        </td>
                        <td className="py-3.5 text-right">
                          <select
                            aria-label={`Order status for ${order._id}`}
                            disabled={
                              busyId === order._id ||
                              order.orderStatus === "CANCELLED"
                            }
                            value={order.orderStatus}
                            onChange={(e) =>
                              handleOrderStatus(order._id, e.target.value)
                            }
                            className="h-8 border border-[#d5d1c8] bg-[#fbfaf7] px-2 text-[10px]"
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="border border-[#dedbd3] px-6 py-12 text-center">
                <p className="font-[var(--serif)] text-2xl">
                  No orders to display
                </p>
              </div>
            )}
          </RevealOnScroll>
        )}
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

      {categoryModalOpen && (
        <CategoryFormModal
          key={editingCategory?.id || "new-category"}
          open={categoryModalOpen}
          editingCategory={editingCategory}
          onClose={() => {
            setCategoryModalOpen(false);
            setEditingCategory(null);
          }}
          onSaved={handleCategorySaved}
        />
      )}
    </>
  );
}

export default AdminPage;
