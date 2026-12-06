import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/seo";

/** robots.txt. Per-audit pages and the API path stay out of crawls; project
 *  pages are left crawlable so crawlers can read their noindex tag. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/live-crawl", "/api/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
