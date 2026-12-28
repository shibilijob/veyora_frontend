import { useRef, useState } from "react";
import { ImagePlus, Trash2, Upload, X } from "lucide-react";
import { createAdminCategory, deleteAdminCategoryImage, updateAdminCategory, uploadAdminCategoryImage } from "../../../services/adminService";

export default function CategoryFormModal({ open, editingCategory, onClose, onSaved }) {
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
