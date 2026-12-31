"use client";

import Image from "next/image";
import { useState } from "react";
import { cloudinaryPath } from "../utils/images";

function CloudinaryImage({ src, alt, ...props }) {
  const [useOriginal, setUseOriginal] = useState(false);

  // Replace the entire responsive source set once. Never retry a failed original.
  if (useOriginal) return <img src={src} alt={alt} {...props} />;
  return <Image src={src} alt={alt} {...props} onError={() => setUseOriginal(true)} />;
}

// Legacy records may use other CDNs. Keep those requests in the browser.
export default function CatalogImage({ src, alt, ...props }) {
  if (!src) return null;
  if (!src.startsWith(cloudinaryPath) || src.includes("?")) {
    return <img src={src} alt={alt} {...props} />;
  }
  return <CloudinaryImage key={src} src={src} alt={alt} {...props} />;
}
