/**
 * Numbers the Zwyp team can change in the admin panel, stored in
 * `settings/market`. These are the starting values; anything missing there
 * falls back to them. The admin panel keeps its own copy of this list.
 */
export type MarketSettings = {
  /** Coins on a scratch card, picked at random between the two. */
  scratchMin: number;
  scratchMax: number;
  /** Extra coins with a member's first scratch card. */
  firstSwapBonus: number;
  /** Hours before new coins can be spent. */
  pendingHours: number;
  /** Days before unspent coins expire. */
  coinDays: number;
  /** Days before an unopened scratch card expires. */
  cardDays: number;
  /** Rewarded swaps a member can have in one day. */
  rewardsPerDay: number;
  /** Days before a swap with the same person is rewarded again. */
  samePairDays: number;
  featurePrice: number;
  featureDays: number;
  /** How many coins take one rupee off in the Shop. */
  coinsPerRupee: number;
  /** The most a brand can let shoppers pay in coins, as a percentage of the item price. */
  maxCoinPercent: number;
  /** Zwyp's share of each sale, as a percentage of the item price. */
  commissionPercent: number;
  /** Lets the team close checkout without a new release. */
  shopOpen: boolean;
};

export const DEFAULT_SETTINGS: MarketSettings = {
  scratchMin: 20,
  scratchMax: 100,
  firstSwapBonus: 50,
  pendingHours: 24,
  coinDays: 180,
  cardDays: 7,
  rewardsPerDay: 3,
  samePairDays: 30,
  featurePrice: 500,
  featureDays: 7,
  coinsPerRupee: 10,
  maxCoinPercent: 10,
  commissionPercent: 5,
  shopOpen: true,
};

/** Swaps confirmed before this don't earn scratch cards. */
export const COINS_START = Date.parse("2026-12-23T00:00:00+05:30");
