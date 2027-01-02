import { CATEGORY_GUIDES, categoryPath } from "@/lib/content/categories";
import { ALL_GUIDES } from "@/lib/content/guides";

export type PublicPage = {
  path: string;
  name: string;
  summary: string;
  /** When its words last really changed. Update it with the page. */
  updated: string;
};

const LAUNCH = "2026-12-24";
const KEYWORDS_ADDED = "2026-12-28";

/** Every page open to search engines, for the sitemap and llms.txt. */
export const MAIN_PAGES: PublicPage[] = [
  { path: "/", name: "Zwyp", summary: "Everything up for swap or free right now.", updated: KEYWORDS_ADDED },
  { path: "/how-it-works", name: "What Zwyp is and how it works", summary: "Listing, replies, picking someone, meeting, and what it costs.", updated: KEYWORDS_ADDED },
  { path: "/swap", name: "Swap things", summary: "Items people want to exchange, by kind.", updated: KEYWORDS_ADDED },
  { path: "/give-away", name: "Give things away", summary: "Free items, and how to give or ask for one.", updated: LAUNCH },
];

export const CATEGORY_PAGES: PublicPage[] = CATEGORY_GUIDES.map((guide) => ({
  path: categoryPath(guide),
  name: guide.name,
  summary: guide.description,
  updated: guide.updated ?? LAUNCH,
}));

export const GUIDE_PAGES: PublicPage[] = [
  { path: "/guides", name: "All guides", summary: "Plain answers to what people ask before their first swap.", updated: KEYWORDS_ADDED },
  ...ALL_GUIDES.map((guide) => ({ path: guide.path, name: guide.heading, summary: guide.description, updated: guide.updated })),
];

export const LEGAL_PAGES: PublicPage[] = [
  { path: "/privacy", name: "Privacy policy", summary: "What Zwyp collects and who can see it.", updated: "2027-01-02" },
  { path: "/delete-account", name: "Delete your account", summary: "How to delete an account, what goes and what is kept.", updated: "2027-01-02" },
  { path: "/terms", name: "Terms of service", summary: "The rules, including what can't be listed.", updated: "2027-01-02" },
];
