export type Guide = {
  path: string;
  /** Short name for the footer. */
  name: string;
  /** The page heading. */
  heading: string;
  /** For the browser tab and search results. */
  title: string;
  description: string;
  published: string;
  updated: string;
  /** For a guide that isn't in English. */
  language?: string;
};

const FIRST = { published: "2026-12-24", updated: "2026-12-24" };
const REVISED = { published: "2026-12-24", updated: "2026-12-28" };
const SECOND = { published: "2026-12-28", updated: "2026-12-28" };

export const GUIDES = {
  barter: {
    path: "/guides/what-is-barter",
    name: "What is barter?",
    heading: "What is barter, and does it still work?",
    title: "What is barter? Meaning, examples and how it works now",
    description: "Barter means exchanging things directly, without money. The meaning, everyday examples, why money replaced it, and how people in India barter online today.",
    ...FIRST,
  },
  safety: {
    path: "/guides/swap-safely",
    name: "Swapping safely",
    heading: "Is it safe to swap with strangers online?",
    title: "Is it safe to swap with strangers online? How to do it",
    description: "Where to meet, what to check, the scams to know and what to do if something goes wrong when you swap or collect used things from a stranger in India.",
    ...REVISED,
  },
  value: {
    path: "/guides/is-it-a-fair-swap",
    name: "Is it a fair swap?",
    heading: "Is it a fair swap? How to value what you have",
    title: "Is it a fair swap? How to value used things",
    description: "A simple way to work out what your used things are worth in a swap, what to do when two items aren't equal, and a worked example.",
    ...FIRST,
  },
  options: {
    path: "/guides/sell-swap-or-give-away",
    name: "OLX alternatives",
    heading: "Sell, swap or give away: what to do with things you don't use",
    title: "OLX alternatives in India: sell, swap or give away",
    description: "Can't sell old items online, or tired of lowball offers? Alternatives to selling on OLX in India: swapping, giving away, donating, and when each makes sense.",
    ...REVISED,
  },
  noMoney: {
    path: "/guides/exchange-without-money",
    name: "Exchange without money",
    heading: "How to exchange things without money",
    title: "How to exchange things without money in India",
    description: "Need something but short of money? How to exchange things you own for things you need, find a match nearby, and what to do when nobody wants to swap.",
    ...SECOND,
  },
  moving: {
    path: "/guides/moving-house",
    name: "Moving house",
    heading: "Too much stuff before a move? What to do with it",
    title: "What to do with old furniture and extra things when moving",
    description: "Shifting house with too much stuff? What to take, swap, give away or scrap, and when to start, so you get rid of things before relocating.",
    ...SECOND,
  },
  kids: {
    path: "/guides/outgrown-kids-things",
    name: "Outgrown kids' things",
    heading: "What to do with clothes, toys and baby things kids outgrow",
    title: "What to do with outgrown kids' clothes, toys and baby items",
    description: "Outgrown kids' clothes, toys your child doesn't play with and baby items you no longer need: what to swap, give away, keep or never pass on.",
    ...SECOND,
  },
  declutter: {
    path: "/guides/declutter-without-waste",
    name: "Declutter without waste",
    heading: "How to declutter your home without throwing things away",
    title: "How to declutter your home without throwing things away",
    description: "Old appliances, a phone in a drawer, gym equipment, a guitar or bicycle no one uses: where each thing at home can go instead of the bin.",
    ...SECOND,
  },
  gifts: {
    path: "/guides/unwanted-gifts",
    name: "Duplicate and unused gifts",
    heading: "Duplicate wedding gifts and unused presents: what to do",
    title: "Duplicate wedding gifts and unused presents: what to do",
    description: "Three dinner sets and four wall clocks? What to do with duplicate wedding gifts and an unused birthday gift: exchange, swap or pass on, politely.",
    ...SECOND,
  },
  hinglish: {
    path: "/guides/purana-saman-exchange",
    name: "Purana saman exchange (Hinglish)",
    heading: "Purana saman exchange kaise kare?",
    title: "Purana saman exchange kaise kare: saman badalne wala app",
    description: "Purani kitab, kapde, phone ya furniture ko bina paise ke exchange kaise kare. Zwyp par saman badalne ka aasan tarika, step by step, aur safety tips.",
    language: "hi-Latn",
    ...SECOND,
  },
} satisfies Record<string, Guide>;

export const ALL_GUIDES: Guide[] = Object.values(GUIDES);

const { barter, noMoney, safety, value, hinglish, options, moving, declutter, kids, gifts } = GUIDES;

export const GUIDE_GROUPS: { title: string; guides: Guide[] }[] = [
  { title: "Swapping without money", guides: [noMoney, safety, value, barter, hinglish] },
  { title: "Things you no longer use", guides: [options, moving, declutter, kids, gifts] },
];

/** What to read after a guide: the rest of its group. */
export const readNext = (guide: Guide) =>
  (GUIDE_GROUPS.find((group) => group.guides.some((other) => other.path === guide.path))?.guides ?? ALL_GUIDES).filter((other) => other.path !== guide.path);
