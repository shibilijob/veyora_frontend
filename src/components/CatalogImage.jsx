import Image from "next/image";
import { cloudinaryPath } from "../utils/images";

// Legacy records may use other CDNs. Keep those requests in the browser.
export default function CatalogImage({ src, alt, ...props }) {
  if (!src) return null;
  if (!src.startsWith(cloudinaryPath) || src.includes("?")) {
    return <img src={src} alt={alt} {...props} />;
  }
  return <Image src={src} alt={alt} {...props} />;
}
