import { privateMeta } from "../../../../lib/metadata";
import { LoginPage } from "../../../../views/AccountPages";

export const metadata = privateMeta("/forgot-password", "Password Assistance", "Get help recovering access to your Veyora account.");

export default function Page() {
  return <LoginPage forgot />;
}
