import { privateMeta } from "../../lib/metadata";
import AdminShell from "./_components/AdminShell";
import { Shell } from "../../components/common/SiteLayout";

export const metadata = privateMeta("/admin", "Admin Studio", "Manage Veyora inventory, customers, and orders.");

export default function AdminLayout({ children }) {
  return <Shell><div><AdminShell>{children}</AdminShell></div></Shell>;
}
