import { useEffect } from "react";

const BASE_URL = "https://visualdrive.co.uk";
const SITE_NAME = "Visual Drive";

interface SEOConfig {
  title: string;
  description: string;
  path: string;
  breadcrumbs?: { name: string; path: string }[];
  noIndex?: boolean;
  ogImage?: string;
  ogType?: string;
  twitterCard?: "summary" | "summary_large_image";
}

function setMetaTag(name: string, content: string, isProperty = false) {
  const attr = isProperty ? "property" : "name";
  let el = document.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setCanonical(url: string) {
  let el = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.href = url;
}

function setBreadcrumbJsonLd(breadcrumbs: { name: string; path: string }[]) {
  const id = "seo-breadcrumb-jsonld";
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement("script");
    el.id = id;
    el.setAttribute("type", "application/ld+json");
    document.head.appendChild(el);
  }
  const items = breadcrumbs.map((b, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: b.name,
    item: `${BASE_URL}${b.path}`,
  }));
  el.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items,
  });
}

export function useSEO({ title, description, path, breadcrumbs, noIndex, ogImage, ogType, twitterCard }: SEOConfig) {
  useEffect(() => {
    const fullTitle = path === "/" ? title : `${title} | ${SITE_NAME}`;
    const canonicalUrl = `${BASE_URL}${path}`;

    document.title = fullTitle;
    setMetaTag("description", description);
    setMetaTag("robots", noIndex ? "noindex, nofollow" : "index, follow");
    setCanonical(canonicalUrl);

    // Open Graph
    setMetaTag("og:title", fullTitle, true);
    setMetaTag("og:description", description, true);
    setMetaTag("og:url", canonicalUrl, true);
    setMetaTag("og:site_name", SITE_NAME, true);
    setMetaTag("og:type", ogType || "website", true);
    if (ogImage) {
      setMetaTag("og:image", ogImage, true);
    }

    // Twitter
    setMetaTag("twitter:card", twitterCard || "summary");
    setMetaTag("twitter:title", fullTitle);
    setMetaTag("twitter:description", description);
    if (ogImage) {
      setMetaTag("twitter:image", ogImage);
    }

    // Breadcrumbs
    if (breadcrumbs && breadcrumbs.length > 0) {
      setBreadcrumbJsonLd([{ name: "Home", path: "/" }, ...breadcrumbs]);
    }

    return () => {
      const el = document.getElementById("seo-breadcrumb-jsonld");
      if (el) el.remove();
    };
  }, [title, description, path, breadcrumbs, noIndex, ogImage, ogType, twitterCard]);
}
