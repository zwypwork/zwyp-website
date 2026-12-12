"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { checkIsAdmin } from "@/lib/firebase/admin";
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
    ];
    let active = true;
    checkIsAdmin(uid).then((isAdmin) => active && set({ isAdmin }));
    return () => {
      active = false;
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [uid]);

  useReservationRepair(uid);

  return children;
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
