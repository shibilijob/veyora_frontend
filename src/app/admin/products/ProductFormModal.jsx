import { useRef, useState } from "react";
import { ImagePlus, Upload, X } from "lucide-react";
import { createAdminProduct, deleteAdminUploadedImage, updateAdminProduct, uploadAdminProductImages } from "../../../services/adminService";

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

export default function ProductFormModal({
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
