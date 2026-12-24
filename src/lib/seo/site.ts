import type { Metadata } from "next";

/** The one address search engines should list, whichever address a page was opened on. */
export const SITE_URL = "https://zwyp.in";
export const SITE_NAME = "Zwyp";
export const SITE_DESCRIPTION =
  "Zwyp is a free barter app for India. Swap books, clothes, phones, furniture and more with people nearby, or give things away. No money needed.";

const SHARE_IMAGE = { url: "/share.png", width: 1200, height: 630, alt: "Zwyp: swap what you have for what you want" };

export const absolute = (path: string) => (path === "/" ? SITE_URL : `${SITE_URL}${path}`);

type PageMeta = {
  path: string;
  title: string;
  description: string;
  /** Use the title as it is, without " · Zwyp" after it. */
  wholeTitle?: boolean;
  article?: { published: string; updated: string };
};

/** Title, description, canonical address and share card for a public page. */
export function pageMeta({ path, title, description, wholeTitle, article }: PageMeta): Metadata {
  return {
    title: wholeTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: "en_IN",
      images: [SHARE_IMAGE],
      ...(article ? { type: "article", publishedTime: article.published, modifiedTime: article.updated } : { type: "website" }),
    },
    twitter: { card: "summary_large_image", title, description, images: [SHARE_IMAGE.url] },
  };
}

/** For screens that need an account: nothing there for a search result to show. */
export const PRIVATE_PAGE: Metadata = { robots: { index: false, follow: true } };
