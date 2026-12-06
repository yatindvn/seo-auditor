import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/seo";

/** sitemap.xml: the public pages, the same ones that carry a canonical tag. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/projects", "/keywords", "/content"].map((path) => ({
    url: path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`,
    changeFrequency: path === "/projects" ? "daily" : "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
