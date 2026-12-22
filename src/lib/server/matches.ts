import "server-only";
import { Timestamp, type DocumentData, type Query, type QueryDocumentSnapshot } from "firebase-admin/firestore";
import { adminDb } from "./firebase-admin";
import { alertOnce, hasBlocked } from "./push";

/** Most members told about one item. */
const MAX_PEOPLE = 60;

/** A phone rings for a match at most this often; the alert is always in the inbox. */
const QUIET_MS = 3 * 60 * 60 * 1000;

/** Runs of one to three words from a title: "Hero road bike" gives "road bike" among others. */
export function phrasesIn(title: string): string[] {
  const words = title.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean).slice(0, 12);
  const phrases = new Set<string>();
  for (let length = 3; length >= 1; length--) {
    for (let start = 0; start + length <= words.length; start++) phrases.add(words.slice(start, start + length).join(" "));
  }
  // Firestore compares against at most 30 values.
  return [...phrases].slice(0, 30);
}

/**
 * Alerts members in the same city who said they want this kind of thing. Runs
 * once per item, the first time it goes live.
 */
export async function tellPeopleWhoWant(ownerId: string, listingId: string) {
  const db = adminDb();
  const listing = (await db.doc(`listings/${listingId}`).get()).data();
  if (!listing || listing.ownerId !== ownerId || listing.status !== "active" || !listing.location?.cityId) return;

  const once = db.doc(`matchRuns/${listingId}`);
  try {
    await once.create({ at: Timestamp.now() });
  } catch {
    return; // already done
  }

  const people = new Map<string, QueryDocumentSnapshot<DocumentData>>();
  const users = db.collection("users");
  // Filtered by city here, not in the query, so no extra index is needed.
  const collect = async (query: Query) => {
    for (const doc of (await query.select("location").limit(500).get()).docs) {
      if (doc.id !== ownerId && doc.get("location.cityId") === listing.location.cityId) people.set(doc.id, doc);
    }
  };
  await Promise.all([
    collect(users.where("wants.categoryIds", "array-contains", listing.categoryId)),
    collect(users.where("wants.keywords", "array-contains-any", phrasesIn(listing.title))),
  ]);

  const place = listing.location.areaName ?? listing.location.cityName;
  await Promise.all(
    [...people.keys()].slice(0, MAX_PEOPLE).map(async (uid) => {
      if (await hasBlocked(uid, ownerId)) return;
      const rhythm = db.doc(`matchRhythm/${uid}`);
      const last = (await rhythm.get()).get("at") as Timestamp | undefined;
      const quiet = last !== undefined && Date.now() - last.toMillis() < QUIET_MS;
      if (!quiet) await rhythm.set({ at: Timestamp.now() });
      await alertOnce(
        uid,
        `match_${listingId}`,
        ownerId,
        {
          type: "item_match",
          title: "Something you want is up",
          body: `${listing.title}, listed by ${listing.owner?.displayName ?? "a member"} in ${place}.`,
          link: `/listings/${listingId}`,
        },
        { photo: listing.photos?.[0], quiet },
      );
    }),
  );
}
