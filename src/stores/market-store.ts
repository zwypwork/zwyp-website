import { create } from "zustand";
import { DEFAULT_SETTINGS, type MarketSettings } from "@/lib/config/market";
import type { Wallet } from "@/types/coins";
import type { AppNotification, Deal, Listing, TrendingItem } from "@/types/market";

/**
 * Live data shared by every signed-in screen: the member's deals, their own
 * listings, notifications and blocks. Filled by MarketProvider.
 */
type MarketState = {
  deals: Deal[] | null;
  myListings: Listing[] | null;
  /** Everyone's newest live listings; `null` while loading. */
  feed: Listing[] | null;
  feedFailed: boolean;
  notifications: AppNotification[] | null;
  blocked: Set<string>;
  /** IDs of saved items; `null` while loading. */
  saves: Set<string> | null;
  wallet: Wallet | null;
  settings: MarketSettings;
  /** What is popular in the member's city; `null` until a screen asks for it. */
  trending: { city: string | null; items: TrendingItem[]; at: number } | null;
  isAdmin: boolean;
  set: (partial: Partial<Omit<MarketState, "set" | "reset">>) => void;
  reset: () => void;
};

const EMPTY = {
  deals: null,
  myListings: null,
  feed: null,
  feedFailed: false,
  notifications: null,
  blocked: new Set<string>(),
  saves: null,
  wallet: null,
  settings: DEFAULT_SETTINGS,
  trending: null,
  isAdmin: false,
};

export const useMarketStore = create<MarketState>()((set) => ({
  ...EMPTY,
  set: (partial) => set(partial),
  reset: () => set({ ...EMPTY, blocked: new Set() }),
}));

export const useDeals = () => useMarketStore((state) => state.deals);
export const useMyListings = () => useMarketStore((state) => state.myListings);
export const useFeed = () => useMarketStore((state) => state.feed);
export const useFeedFailed = () => useMarketStore((state) => state.feedFailed);
export const useNotifications = () => useMarketStore((state) => state.notifications);
export const useBlocked = () => useMarketStore((state) => state.blocked);
export const useSaves = () => useMarketStore((state) => state.saves);
export const useWallet = () => useMarketStore((state) => state.wallet);
export const useSettings = () => useMarketStore((state) => state.settings);
export const useIsAdmin = () => useMarketStore((state) => state.isAdmin);
