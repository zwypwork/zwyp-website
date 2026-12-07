"use client";

import { useEffect, type ReactNode } from "react";
import { checkIsAdmin } from "@/lib/firebase/admin";
import { subscribeMemberDeals } from "@/lib/firebase/deals";
import { subscribeActiveListings, subscribeMemberListings } from "@/lib/firebase/listings";
import { subscribeNotifications } from "@/lib/firebase/notifications";
import { subscribeBlocks } from "@/lib/firebase/safety";
import { useMarketStore } from "@/stores/market-store";
import { useSessionStatus, useSessionUser } from "@/stores/session-store";

/** Opens the member's live subscriptions once, for every signed-in screen. */
export function MarketProvider({ children }: { children: ReactNode }) {
  const user = useSessionUser();
  const status = useSessionStatus();
  const uid = status === "ready" ? user?.uid : undefined;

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

  return children;
}
