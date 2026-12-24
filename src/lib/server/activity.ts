import "server-only";
import { FieldValue, Timestamp } from "firebase-admin/firestore";
import type { TrendingItem } from "@/types/market";
import { adminDb } from "./firebase-admin";
import { DAY, HOUR, indianDay, member, Refused } from "./market";

/** Trending looks at this much recent activity. */
const WINDOW_MS = 48 * HOUR;
/** A city's list is worked out again at most this often. */
const REFRESH_MS = 10 * 60_000;
const WEIGHT = { view: 1, save: 3, response: 5 };
/** Less than this and an item isn't popular yet. */
const MIN_SCORE = 3;
const TOP = 20;

/** Copying the count to the listing wakes everyone browsing, so busy items do it now and then. */
const COPY_EVERY_MS = 5 * 60_000;
const COPY_ALWAYS_BELOW = 50;

const activity = () => adminDb().collection("listingActivity");
const statsRef = (id: string) => adminDb().doc(`listingStats/${id}`);

/** Counts one view per person per day. The owner's own visits don't count. */
export async function recordView(uid: string, listingId: string) {
  const db = adminDb();
  const today = indianDay();
  const listingRef = db.doc(`listings/${listingId}`);
  const viewRef = activity().doc(`view_${listingId}_${uid}_${today}`);
  return db.runTransaction(async (transaction) => {
    const [listing, view, stats] = await transaction.getAll(listingRef, viewRef, statsRef(listingId));
    const data = listing.data();
    const views: number = stats.get("views") ?? 0;
    if (!data || data.status !== "active" || data.ownerId === uid || view.exists) return { views };

    const now = Timestamp.now();
    const next = views + 1;
    const copiedAt = (stats.get("copiedAt") as Timestamp | undefined)?.toMillis() ?? 0;
    const copy = next < COPY_ALWAYS_BELOW || now.toMillis() - copiedAt > COPY_EVERY_MS;
    transaction.create(viewRef, { type: "view", listingId, cityId: data.location.cityId, uid, at: now });
    transaction.set(
      statsRef(listingId),
      { ownerId: data.ownerId, views: next, days: { [today]: FieldValue.increment(1) }, ...(copy ? { copiedAt: now } : {}) },
      { merge: true },
    );
    if (copy) transaction.update(listingRef, { views: next });
    return { views: next };
  });
}

/** Adds an item to the member's saved list, or takes it off. */
export async function setSaved(uid: string, listingId: string, saved: boolean) {
  const db = adminDb();
  const listingRef = db.doc(`listings/${listingId}`);
  const saveRef = db.doc(`users/${uid}/saves/${listingId}`);
  const traceRef = activity().doc(`save_${listingId}_${uid}`);
  await db.runTransaction(async (transaction) => {
    const [listing, save, stats] = await transaction.getAll(listingRef, saveRef, statsRef(listingId));
    if (save.exists === saved) return;
    const data = listing.data();
    if (saved) {
      if (!data || data.status !== "active") throw new Refused("This item isn't available any more.");
      if (data.ownerId === uid) throw new Refused("This is your own item.");
      transaction.create(saveRef, { at: Timestamp.now() });
      transaction.set(traceRef, { type: "save", listingId, cityId: data.location.cityId, uid, at: Timestamp.now() });
    } else {
      transaction.delete(saveRef);
      transaction.delete(traceRef);
    }
    const saves = Math.max(0, (stats.get("saves") ?? 0) + (saved ? 1 : -1));
    transaction.set(statsRef(listingId), { saves, ...(data ? { ownerId: data.ownerId } : {}) }, { merge: true });
  });
  return { saved };
}

/** What is popular in the member's city now, worked out again when it's a few minutes old. */
export async function trendingFor(uid: string): Promise<{ city: string | null; items: TrendingItem[] }> {
  const { location } = await member(uid);
  if (!location) return { city: null, items: [] };
  const db = adminDb();
  const ref = db.doc(`trending/${location.cityId}`);
  const current = (await ref.get()).data();
  const age = Date.now() - ((current?.updatedAt as Timestamp | undefined)?.toMillis() ?? 0);
  if (current && age < REFRESH_MS) return { city: location.cityName, items: current.items };

  const since = Timestamp.fromMillis(Date.now() - WINDOW_MS);
  const [traces, deals] = await Promise.all([
    activity().where("cityId", "==", location.cityId).where("at", ">", since).limit(5000).get(),
    db.collection("deals").where("createdAt", ">", since).select("listing.id").limit(2000).get(),
  ]);
  const scores = new Map<string, number>();
  const add = (id: string, points: number) => scores.set(id, (scores.get(id) ?? 0) + points);
  for (const doc of traces.docs) add(doc.get("listingId"), WEIGHT[doc.get("type") as "view" | "save"]);
  const responses = new Map<string, number>();
  for (const doc of deals.docs) {
    const id = doc.get("listing.id") as string;
    responses.set(id, (responses.get(id) ?? 0) + 1);
    add(id, WEIGHT.response);
  }

  const best = [...scores].filter(([, score]) => score >= MIN_SCORE).sort((a, b) => b[1] - a[1]).slice(0, TOP * 3);
  const before = new Map<string, number>((current?.items ?? []).map((item: TrendingItem, index: number) => [item.id, index]));
  const items: TrendingItem[] = [];
  if (best.length > 0) {
    const [listings, stats] = await Promise.all([
      db.getAll(...best.map(([id]) => db.doc(`listings/${id}`))),
      db.getAll(...best.map(([id]) => statsRef(id))),
    ]);
    listings.forEach((listing, index) => {
      const data = listing.data();
      if (!data || data.status !== "active" || data.type === "sell" || data.location?.cityId !== location.cityId) return;
      if (items.length === TOP) return;
      const was = before.get(listing.id);
      const rank = items.length;
      items.push({
        id: listing.id,
        ownerId: data.ownerId,
        title: data.title,
        photo: data.photos?.[0] ?? null,
        views: stats[index].get("views") ?? 0,
        responses: responses.get(listing.id) ?? 0,
        // Nothing was listed before, so there is nothing to move against.
        move: before.size === 0 ? "same" : was === undefined ? "new" : was > rank ? "up" : was < rank ? "down" : "same",
      });
    });
  }
  await ref.set({ cityName: location.cityName, items, updatedAt: Timestamp.now() });
  return { city: location.cityName, items };
}

/** Views and saves only matter for Trending for two days. */
export async function clearOldActivity() {
  let removed = 0;
  // Bounded, so one run can never go on too long; the next day continues.
  for (let round = 0; round < 10; round++) {
    const old = await activity().where("at", "<", Timestamp.fromMillis(Date.now() - 3 * DAY)).limit(400).get();
    if (old.empty) break;
    const batch = adminDb().batch();
    old.docs.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
    removed += old.size;
  }
  return removed;
}
