import { create } from "zustand";
import type { AppNotification, Deal, Listing } from "@/types/market";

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
export const useIsAdmin = () => useMarketStore((state) => state.isAdmin);
