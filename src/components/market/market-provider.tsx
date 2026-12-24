"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { COINS_START } from "@/lib/config/market";
import { subscribeSaves } from "@/lib/firebase/activity";
import { checkIsAdmin } from "@/lib/firebase/admin";
import { rewardSwap, subscribeSettings, subscribeWallet } from "@/lib/firebase/coins";
import { closeStuckOffers, releaseCancelledDealItems, releaseStaleReservations, subscribeMemberDeals } from "@/lib/firebase/deals";
import { subscribeActiveListings, subscribeMemberListings } from "@/lib/firebase/listings";
import { subscribeNotifications } from "@/lib/firebase/notifications";
import { subscribeBlocks } from "@/lib/firebase/safety";
import { useDeals, useMarketStore, useMyListings } from "@/stores/market-store";
import { useProfile, useSessionUser } from "@/stores/session-store";

/** Opens the member's live subscriptions once, for every signed-in screen. */
export function MarketProvider({ children }: { children: ReactNode }) {
  const user = useSessionUser();
  const profile = useProfile();
  // Once the profile exists, finished or not.
  const uid = profile && user ? user.uid : undefined;

  useEffect(() => {
    const { set, reset } = useMarketStore.getState();
    if (!uid) {
      reset();
      return;
    }
    const logError = (what: string) => (error: Error) => console.error(`${what} subscription failed`, error);
    const unsubscribers = [
      subscribeMemberDeals(uid, (deals) => set({ deals }), logError("Deals")),
      subscribeMemberListings(uid, (myListings) => set({ myListings }), logError("Listings")),
      subscribeActiveListings(
        (feed) => set({ feed, feedFailed: false }),
        (error) => {
          logError("Feed")(error);
          set({ feedFailed: true });
        },
      ),
      subscribeNotifications(uid, (notifications) => set({ notifications }), logError("Notifications")),
      subscribeBlocks(uid, (blocked) => set({ blocked }), logError("Blocks")),
      subscribeSaves(uid, (saves) => set({ saves }), logError("Saves")),
      subscribeWallet(uid, (wallet) => set({ wallet }), logError("Wallet")),
      subscribeSettings((settings) => set({ settings }), logError("Settings")),
    ];
    let active = true;
    checkIsAdmin(uid).then((isAdmin) => active && set({ isAdmin }));
    return () => {
      active = false;
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [uid]);

  useReservationRepair(uid);
  useSwapRewards(uid);

  return children;
}

const REWARD_WINDOW_MS = 7 * 86400_000;

/** Asks for the scratch card as soon as a swap completes. The server gives each one out once. */
function useSwapRewards(uid: string | undefined) {
  const deals = useDeals();
  const asked = useRef(new Set<string>());

  useEffect(() => {
    if (!uid || !deals) return;
    const since = Math.max(COINS_START, Date.now() - REWARD_WINDOW_MS);
    for (const deal of deals) {
      const key = `${uid}:${deal.id}`;
      if (deal.kind !== "swap" || deal.status !== "completed" || (deal.firstDoneAt?.getTime() ?? 0) < since || asked.current.has(key)) continue;
      asked.current.add(key);
      rewardSwap(deal.id).catch((error) => console.warn("Scratch card not ready", error));
    }
  }, [uid, deals]);
}

/**
 * Checks each reserved item and cancelled deal once per visit, and puts items
 * back on Browse if a deal ended but the item was left reserved.
 */
function useReservationRepair(uid: string | undefined) {
  const myListings = useMyListings();
  const deals = useDeals();
  const checked = useRef(new Set<string>());

  useEffect(() => {
    if (!uid || !myListings) return;
    const fresh = myListings.filter((item) => item.status === "reserved" && !checked.current.has(`l:${item.id}:${item.dealId}`));
    fresh.forEach((item) => checked.current.add(`l:${item.id}:${item.dealId}`));
    if (fresh.length) releaseStaleReservations(fresh);
  }, [uid, myListings]);

  useEffect(() => {
    if (!uid || !deals) return;
    const fresh = deals.filter((deal) => deal.status === "cancelled" && !checked.current.has(`d:${deal.id}`));
    fresh.forEach((deal) => checked.current.add(`d:${deal.id}`));
    if (fresh.length) releaseCancelledDealItems(fresh, uid);
  }, [uid, deals]);

  // Open offers on this member's items that went elsewhere; checked when either list changes.
  const profile = useProfile();
  const closing = useRef(false);
  useEffect(() => {
    if (!uid || !deals || !myListings || !profile || closing.current) return;
    closing.current = true;
    closeStuckOffers(deals, myListings, profile).finally(() => {
      closing.current = false;
    });
  }, [uid, deals, myListings, profile]);
}
