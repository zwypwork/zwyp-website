import {
  arrayUnion,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from "firebase/firestore";
import type { Deal, Rating } from "@/types/market";
import type { UserProfile } from "@/types/user";
import { firebase } from "./client";
import { toDate } from "./convert";
import { otherParty } from "./deals";
import { notify } from "./notifications";

export type RatingSummary = { average: number | null; count: number };

export function summarise(ratings: Rating[]): RatingSummary {
  if (ratings.length === 0) return { average: null, count: 0 };
  const total = ratings.reduce((sum, rating) => sum + rating.stars, 0);
  return { average: Math.round((total / ratings.length) * 10) / 10, count: ratings.length };
}

/** Rates the other side of a completed deal; each side rates once. */
export async function submitRating(deal: Deal, me: UserProfile, stars: number, review: string | null) {
  const other = otherParty(deal, me.uid);
  const batch = writeBatch(firebase().db);
  batch.set(doc(firebase().db, "ratings", `${deal.id}_${me.uid}`), {
    dealId: deal.id,
    raterId: me.uid,
    rateeId: other.uid,
    raterName: me.displayName,
    stars,
    review: review?.trim() ? review.trim().slice(0, 300) : null,
    createdAt: serverTimestamp(),
  });
  batch.update(doc(firebase().db, "deals", deal.id), { ratedBy: arrayUnion(me.uid), updatedAt: serverTimestamp() });
  await batch.commit();
  await notify(other.uid, me.uid, {
    type: "rated_you",
    title: `${me.displayName} gave you ${stars} ${stars === 1 ? "star" : "stars"}`,
    body: review?.trim() || `For ${deal.listing.title}.`,
    link: `/deals/${deal.id}`,
  });
}

/** Ratings a member has received, newest first. */
export function subscribeRatingsFor(uid: string, onChange: (ratings: Rating[]) => void, onError: (error: Error) => void) {
  return onSnapshot(
    query(collection(firebase().db, "ratings"), where("rateeId", "==", uid), orderBy("createdAt", "desc"), limit(100)),
    (snapshot) =>
      onChange(
        snapshot.docs.map((item) => {
          const data = item.data();
          return {
            id: item.id,
            dealId: data.dealId,
            raterId: data.raterId,
            rateeId: data.rateeId,
            raterName: data.raterName ?? "Member",
            stars: data.stars,
            review: data.review ?? null,
            createdAt: toDate(data.createdAt),
          };
        }),
      ),
    onError,
  );
}
