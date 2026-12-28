"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { Edit3, Plus, Search, Trash2, X } from "lucide-react";
import { useCatalogStore } from "../../../store/useCatalogStore";
import { deleteAdminCategory, getAdminCategories, updateAdminCategory } from "../../../services/adminService";
import { RevealOnScroll } from "../../../components/common/MotionPrimitives";
import Feedback from "../_components/Feedback";

const CategoryFormModal = dynamic(() => import("./CategoryFormModal"));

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

export default function CategoriesPanel() {
  // Shared feedback
  const [busyId, setBusyId] = useState("");
  const [bannerError, setBannerError] = useState("");
  const [bannerSuccess, setBannerSuccess] = useState("");

  const seedCategories = useCatalogStore((s) => s.seedCategories);
  const [categories, setCategories] = useState([]);
  // Category tab state
  const [categorySearch, setCategorySearch] = useState("");
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  useEffect(() => {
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
  }, []);

  useEffect(() => {
    if (!categoriesLoading && !bannerError) {
      seedCategories(categories.filter((item) => item.isActive).map(({ title, slug }) => ({ title, slug })));
    }
  }, [categories, categoriesLoading, bannerError, seedCategories]);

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
    } catch (err) {
      setBannerError(err?.message || "Could not delete category.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <>
      <section className="section pt-2">
        <Feedback bannerError={bannerError} bannerSuccess={bannerSuccess} />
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
      </section>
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
