"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { fetchTrending, subscribeStats } from "@/lib/firebase/activity";
import { subscribeDeal, subscribeMessages } from "@/lib/firebase/deals";
import { subscribeListing, subscribePublicMemberListings } from "@/lib/firebase/listings";
import { subscribeRatingsFor } from "@/lib/firebase/ratings";
import { subscribeToProfile } from "@/lib/firebase/users";
import { useMarketStore } from "@/stores/market-store";
import { useSessionUser } from "@/stores/session-store";
import type { ChatMessage, Deal, Listing, ListingStats, Rating } from "@/types/market";
import type { UserProfile } from "@/types/user";

/** `undefined` while loading, `null` when missing or unreadable. */
export type Loadable<T> = T | null | undefined;

/** Keeps one live subscription for `key`. `subscribe` must not change between renders. */
export function useLive<T>(
  key: string | null,
  subscribe: (key: string, onChange: (value: T) => void, onError: (error: Error) => void) => () => void,
  missing: T,
): Loadable<T> {
  const [state, setState] = useState<{ key: string | null; value: Loadable<T> }>({ key, value: undefined });

  useEffect(() => {
    if (!key) return;
    return subscribe(
      key,
      (value) => setState({ key, value }),
      (error) => {
        console.error("Subscription failed", error);
        setState({ key, value: missing });
      },
    );
    // `subscribe` and `missing` are module-level constants at every call site.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return state.key === key ? state.value : undefined;
}

export const useListing = (id: string | null) => useLive<Listing | null>(id, subscribeListing, null);

export const useDeal = (id: string | null) => useLive<Deal | null>(id, subscribeDeal, null);

export const useMemberProfile = (uid: string | null) =>
  useLive<UserProfile | null>(uid, (key, onChange, onError) => subscribeToProfile(key, onChange, onError), null);

/** Another member's listings that others may see (not their drafts, paused or removed items). */
export const useMemberListings = (uid: string | null) => useLive<Listing[]>(uid, subscribePublicMemberListings, []);

export const useRatings = (uid: string | null) => useLive<Rating[]>(uid, subscribeRatingsFor, []);

export const useMessages = (dealId: string | null) => useLive<ChatMessage[]>(dealId, subscribeMessages, []);

/*
 * One shared clock for countdowns and expiry checks. The browser reads the
 * real time as soon as a screen asks for it, so a countdown never starts from
 * zero; prerendering gets 0 and never reads the clock. Ticks once a minute
 * while any screen is listening.
 */
const TICK_MS = 60_000;
let clockNow = 0;
let clockTimer: ReturnType<typeof setInterval> | null = null;
const clockListeners = new Set<() => void>();

function subscribeClock(onChange: () => void) {
  clockListeners.add(onChange);
  if (!clockTimer) {
    clockTimer = setInterval(() => {
      clockNow = Date.now();
      clockListeners.forEach((listener) => listener());
    }, TICK_MS);
  }
  return () => {
    clockListeners.delete(onChange);
    if (clockListeners.size === 0 && clockTimer) {
      clearInterval(clockTimer);
      clockTimer = null;
    }
  };
}

function readClock() {
  // Refresh when stale, so a screen opened long after the last tick is still right.
  const actual = Date.now();
  if (actual - clockNow >= TICK_MS) clockNow = actual;
  return clockNow;
}

const serverClock = () => 0;

/** Current time to the minute, for countdowns and expiry checks. */
export function useNow() {
  return useSyncExternalStore(subscribeClock, readClock, serverClock);
}

const TRENDING_FOR_MS = 10 * 60_000;

/** What is popular in the member's city. Asked for once, then kept for a few minutes. */
export function useTrending(wanted = true) {
  const trending = useMarketStore((state) => state.trending);
  const uid = useSessionUser()?.uid;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!wanted || !uid) return;
    const kept = useMarketStore.getState().trending;
    if (kept && Date.now() - kept.at < TRENDING_FOR_MS) return;
    let active = true;
    fetchTrending().then(
      (result) => active && useMarketStore.getState().set({ trending: { ...result, at: Date.now() } }),
      (error) => {
        console.warn("Trending not loaded", error);
        if (active) setFailed(true);
      },
    );
    return () => {
      active = false;
    };
  }, [wanted, uid]);

  return { trending, failed: failed && !trending };
}

export const useStats = (listingId: string | null) => useLive<ListingStats | null>(listingId, subscribeStats, null);
