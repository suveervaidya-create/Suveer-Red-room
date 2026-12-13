import type { MetadataRoute } from "next";
import { SITE_LAST_UPDATED, SITE_PAGES, SITE_URL } from "@/lib/seo";

/**
 * The XML sitemap. Every indexable document on the site lives in SITE_PAGES, so
 * a new page appears here the moment it is added to that list. Section anchors
 * (#work, #process, …) are not separate URLs and are listed in /llms.txt
 * instead.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(SITE_LAST_UPDATED);

  return SITE_PAGES.map((page) => ({
    url: `${SITE_URL}${page.path}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: page.path === "/" ? 1 : 0.8,
    images: [
      `${SITE_URL}/opengraph-image.png`,
      `${SITE_URL}/brand/red-room.png`,
    ],
  }));
}
