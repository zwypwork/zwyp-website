"use client";

import { useEffect, useState } from "react";
import { subscribeDeal, subscribeMessages } from "@/lib/firebase/deals";
import { subscribeListing, subscribeMemberListings } from "@/lib/firebase/listings";
import { subscribeRatingsFor } from "@/lib/firebase/ratings";
import { subscribeToProfile } from "@/lib/firebase/users";
import type { ChatMessage, Deal, Listing, Rating } from "@/types/market";
import type { UserProfile } from "@/types/user";

/** `undefined` while loading, `null` when missing or unreadable. */
type Loadable<T> = T | null | undefined;

function useLive<T>(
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

export const useMemberListings = (uid: string | null) => useLive<Listing[]>(uid, subscribeMemberListings, []);

export const useRatings = (uid: string | null) => useLive<Rating[]>(uid, subscribeRatingsFor, []);

export const useMessages = (dealId: string | null) => useLive<ChatMessage[]>(dealId, subscribeMessages, []);

/**
 * Current time, refreshed every minute, for countdowns and expiry checks.
 * Starts at 0 so prerendering never reads the clock; the browser fills it in
 * straight away.
 */
export function useNow(intervalMs = 60_000) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, intervalMs);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [intervalMs]);
  return now;
}
