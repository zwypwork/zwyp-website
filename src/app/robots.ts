import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo/site";

/**
 * Open to every crawler, search and AI alike. Screens that need an account
 * aren't blocked here: they carry a "noindex" tag, which a crawler can only
 * read if it may open the page.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
