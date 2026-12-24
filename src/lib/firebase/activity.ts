import { collection, doc, onSnapshot } from "firebase/firestore";
import type { ListingStats, TrendingItem } from "@/types/market";
import { api } from "./api";
import { firebase } from "./client";

/** Counts the visit; the server ignores repeats on the same day. */
export const recordView = (id: string) => api<{ views: number }>("listings/view", { id });

export const setSaved = (id: string, saved: boolean) => api("listings/save", { id, saved });

export const fetchTrending = () => api<{ city: string | null; items: TrendingItem[] }>("listings/trending");

/** IDs of the items the member saved. */
export function subscribeSaves(uid: string, onChange: (ids: Set<string>) => void, onError: (error: Error) => void) {
  return onSnapshot(
    collection(firebase().db, "users", uid, "saves"),
    (snapshot) => onChange(new Set(snapshot.docs.map((item) => item.id))),
    onError,
  );
}

/** Views and saves, for the item's owner. */
export function subscribeStats(listingId: string, onChange: (stats: ListingStats) => void, onError: (error: Error) => void) {
  return onSnapshot(
    doc(firebase().db, "listingStats", listingId),
    (snapshot) => {
      const data = snapshot.data();
      onChange({ views: data?.views ?? 0, saves: data?.saves ?? 0, days: data?.days ?? {} });
    },
    onError,
  );
}
