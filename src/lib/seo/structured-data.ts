import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, absolute } from "./site";

const ORGANISATION = { "@id": `${SITE_URL}/#organization` };

export type Crumb = { name: string; path: string };

/** Who runs the site and what it is called, for the home page. */
export function siteData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        ...ORGANISATION,
        name: SITE_NAME,
        url: SITE_URL,
        logo: `${SITE_URL}/icons/icon-512.png`,
        description: SITE_DESCRIPTION,
        areaServed: { "@type": "Country", name: "India" },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        alternateName: "zwyp.in",
        url: SITE_URL,
        inLanguage: "en-IN",
        publisher: ORGANISATION,
      },
    ],
  };
}

export function breadcrumbData(crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absolute(crumb.path),
    })),
  };
}

export function articleData(guide: { path: string; title: string; description: string; published: string; updated: string; language?: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    datePublished: guide.published,
    dateModified: guide.updated,
    mainEntityOfPage: absolute(guide.path),
    image: `${SITE_URL}/share.png`,
    inLanguage: guide.language ?? "en-IN",
    author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    publisher: { "@type": "Organization", ...ORGANISATION, name: SITE_NAME, logo: { "@type": "ImageObject", url: `${SITE_URL}/icons/icon-512.png` } },
  };
}
