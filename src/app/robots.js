import { absolute } from "../lib/metadata";

export default function robots() {
  return {
    // Crawlers must be able to read the noindex directive on private shells.
    // Express enforces authentication and authorization for the actual data.
    rules: { userAgent: "*", allow: "/" },
    sitemap: absolute("/sitemap.xml"),
  };
}
