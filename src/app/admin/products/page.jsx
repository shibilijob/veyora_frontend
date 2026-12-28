import { privateMeta } from "../../../lib/metadata";
import ProductsPanel from "./ProductsPanel";

export const metadata = privateMeta("/admin/products", "Products | Admin Studio", "Manage Veyora products.");

export default function ProductsPage() {
  return <ProductsPanel />;
}
