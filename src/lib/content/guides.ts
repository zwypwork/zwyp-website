export type Guide = {
  path: string;
  /** The page heading. */
  heading: string;
  /** For the browser tab and search results. */
  title: string;
  description: string;
  published: string;
  updated: string;
};

const FIRST = { published: "2026-12-24", updated: "2026-12-24" };

export const GUIDES = {
  barter: {
    path: "/guides/what-is-barter",
    heading: "What is barter, and does it still work?",
    title: "What is barter? Meaning, examples and how it works now",
    description: "Barter means exchanging things directly, without money. The meaning, everyday examples, why money replaced it, and how people in India barter online today.",
    ...FIRST,
  },
  safety: {
    path: "/guides/swap-safely",
    heading: "How to swap with a stranger safely",
    title: "How to swap safely with someone you met online",
    description: "Where to meet, what to check, the scams to know and what to do if something goes wrong when you swap or collect used things from a stranger in India.",
    ...FIRST,
  },
  value: {
    path: "/guides/is-it-a-fair-swap",
    heading: "Is it a fair swap? How to value what you have",
    title: "Is it a fair swap? How to value used things",
    description: "A simple way to work out what your used things are worth in a swap, what to do when two items aren't equal, and a worked example.",
    ...FIRST,
  },
  options: {
    path: "/guides/sell-swap-or-give-away",
    heading: "Sell, swap or give away: what to do with things you don't use",
    title: "OLX alternatives: sell, swap or give away old things",
    description: "Selling on OLX isn't the only choice. Compare selling, swapping, giving away, donating and recycling used things in India, and when each makes sense.",
    ...FIRST,
  },
} satisfies Record<string, Guide>;

export const ALL_GUIDES: Guide[] = Object.values(GUIDES);
