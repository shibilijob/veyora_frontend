import { privateMeta } from "../../../lib/metadata";
import UsersPanel from "./UsersPanel";

export const metadata = privateMeta("/admin/users", "Users | Admin Studio", "Manage Veyora users.");

export default function UsersPage() {
  return <UsersPanel />;
}
