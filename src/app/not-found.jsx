import { NotFound } from "../views/BrandPages";
import { Shell } from "../components/common/SiteLayout";

export default function MissingPage() {
  return <Shell><div><NotFound /></div></Shell>;
}

export const metadata = {
  title: "Page Not Found | VEYORA.LUX",
  robots: { index: false, follow: false },
};
