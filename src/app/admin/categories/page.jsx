import { privateMeta } from "../../../lib/metadata";
import CategoriesPanel from "./CategoriesPanel";

export const metadata = privateMeta("/admin/categories", "Categories | Admin Studio", "Manage Veyora categories.");

export default function CategoriesPage() {
  return <CategoriesPanel />;
}
