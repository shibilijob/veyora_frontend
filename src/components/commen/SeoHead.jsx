import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE_NAME = "VEYORA.LUX";
const DEFAULT_DESCRIPTION =
  "Discover pieces chosen to complete every look. Refined luxury across signature fragrances, belts, footwear, and accessories.";

function setMetaTag(selector, attrName, attrValue, content) {
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

function setCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

export function SeoHead({
  title,
  description = DEFAULT_DESCRIPTION,
  image,
  type = "website",
  noindex = false,
  jsonLd = null,
}) {
  const { pathname } = useLocation();

  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} | A Considered Collection`;
    document.title = fullTitle;

    const origin = window.location.origin;
    const canonicalUrl = `${origin}${pathname}`;
    const robotsValue = noindex ? "noindex, nofollow" : "index, follow";

    setMetaTag('meta[name="description"]', "name", "description", description);
    setMetaTag('meta[name="robots"]', "name", "robots", robotsValue);
    setCanonical(canonicalUrl);

    setMetaTag('meta[property="og:title"]', "property", "og:title", fullTitle);
    setMetaTag('meta[property="og:description"]', "property", "og:description", description);
    setMetaTag('meta[property="og:type"]', "property", "og:type", type);
    setMetaTag('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    setMetaTag('meta[property="og:site_name"]', "property", "og:site_name", SITE_NAME);

    setMetaTag('meta[name="twitter:card"]', "name", "twitter:card", image ? "summary_large_image" : "summary");
    setMetaTag('meta[name="twitter:title"]', "name", "twitter:title", fullTitle);
    setMetaTag('meta[name="twitter:description"]', "name", "twitter:description", description);

    if (image) {
      setMetaTag('meta[property="og:image"]', "property", "og:image", image);
      setMetaTag('meta[name="twitter:image"]', "name", "twitter:image", image);
    }

    const existingScript = document.head.querySelector('script[data-seo-jsonld="true"]');
    if (jsonLd) {
      const script = existingScript || document.createElement("script");
      script.type = "application/ld+json";
      script.setAttribute("data-seo-jsonld", "true");
      script.textContent = JSON.stringify(jsonLd);
      if (!existingScript) {
        document.head.appendChild(script);
      }
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [title, description, image, type, noindex, jsonLd, pathname]);

  return null;
}
