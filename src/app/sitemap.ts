import type { MetadataRoute } from "next";
import { CATEGORY_PAGES, GUIDE_PAGES, LEGAL_PAGES, MAIN_PAGES } from "@/lib/seo/pages";
import { absolute } from "@/lib/seo/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [...MAIN_PAGES, ...CATEGORY_PAGES, ...GUIDE_PAGES, ...LEGAL_PAGES].map((page) => ({
    url: absolute(page.path),
    lastModified: page.updated,
  }));
}
