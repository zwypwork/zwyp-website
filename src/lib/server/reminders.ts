import "server-only";
import { Timestamp, type DocumentData } from "firebase-admin/firestore";
import { adminDb } from "./firebase-admin";
import { alertOnce } from "./push";

const DAY_MS = 24 * 60 * 60 * 1000;

/** How long an accepted deal can sit before we ask whether they met. */
const MEET_AFTER_MS = 3 * DAY_MS;

const nameOf = (deal: DocumentData, uid: string) => deal.people?.[uid]?.displayName ?? "The other member";

/**
 * Offers last 48 hours, so a daily run sees each one in its final day once.
 * Tells whoever still has to answer.
 */
async function offersEnding(now: number) {
  const ending = await adminDb()
    .collection("deals")
    .where("expiresAt", ">", Timestamp.fromMillis(now))
    .where("expiresAt", "<=", Timestamp.fromMillis(now + DAY_MS))
    .limit(500)
    .get();
  const sent = await Promise.all(
    ending.docs.map((doc) => {
      const deal = doc.data();
      if (deal.status !== "pending" && deal.status !== "countered") return false;
      const countered = deal.status === "countered";
      const to = countered ? deal.requesterId : deal.ownerId;
      const from = countered ? deal.ownerId : deal.requesterId;
      return alertOnce(to, `ending_${doc.id}_${deal.expiresAt.seconds}`, from, {
        type: "offer_expiring",
        title: `${nameOf(deal, from)} is waiting for your answer`,
        body: `Their ${deal.kind === "swap" ? "offer" : "request"} for ${deal.listing.title} closes in less than a day.`,
        link: `/deals/${doc.id}`,
      });
    }),
  );
  return sent.filter(Boolean).length;
}

/** Accepted deals nobody has touched for a few days: did they meet? Asked once per deal. */
async function dealsWaiting(now: number) {
  const accepted = await adminDb().collection("deals").where("status", "==", "accepted").limit(500).get();
  const sent = await Promise.all(
    accepted.docs.flatMap((doc) => {
      const deal = doc.data();
      const quietFor = now - (deal.updatedAt?.toMillis() ?? now);
      if (quietFor < MEET_AFTER_MS) return [];
      return [deal.ownerId as string, deal.requesterId as string]
        .filter((uid) => !deal.doneBy?.includes(uid))
        .map((uid) => {
          const other = uid === deal.ownerId ? deal.requesterId : deal.ownerId;
          const otherDone = deal.doneBy?.includes(other);
          return alertOnce(uid, `meet_${doc.id}`, other, {
            type: "meet_reminder",
            title: otherDone ? `${nameOf(deal, other)} says it's done` : `Have you met ${nameOf(deal, other)} yet?`,
            body: otherDone
              ? `Confirm it for ${deal.listing.title} too, so the deal can finish.`
              : `Confirm the ${deal.listing.title} deal if you have, or message them to agree a time.`,
            link: `/deals/${doc.id}`,
          });
        });
    }),
  );
  return sent.filter(Boolean).length;
}

export async function sendReminders(now = Date.now()) {
  const [ending, waiting] = await Promise.all([offersEnding(now), dealsWaiting(now)]);
  return { ending, waiting };
}
