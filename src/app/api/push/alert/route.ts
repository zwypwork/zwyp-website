import { Timestamp } from "firebase-admin/firestore";
import { z } from "zod";
import { adminDb } from "@/lib/server/firebase-admin";
import { memberRoute } from "@/lib/server/member-route";
import { hasBlocked, push, type Alert } from "@/lib/server/push";

const id = z.string().regex(/^[A-Za-z0-9_-]{1,128}$/);

/** The alerts members leave for each other. The rest are written by the server. */
const FROM_MEMBERS = [
  "deal_new",
  "deal_accepted",
  "deal_declined",
  "deal_countered",
  "deal_cancelled",
  "message",
  "done_reminder",
  "rate_request",
  "rated_you",
];

const FRESH_MS = 10 * 60 * 1000;

/**
 * Sends an alert the caller has just left in someone's inbox to that person's
 * phones. Each alert goes out once, and only between the two people in the
 * deal it is about, so it can't be used to message strangers.
 */
export const POST = memberRoute(z.object({ to: id, id }), async (uid, body) => {
  const db = adminDb();
  const ref = db.doc(`users/${body.to}/notifications/${body.id}`);

  const alert = await db.runTransaction(async (transaction) => {
    const data = (await transaction.get(ref)).data();
    if (!data || data.fromUid !== uid || data.pushedAt || data.read) return null;
    if (!FROM_MEMBERS.includes(data.type)) return null;
    if (!(data.createdAt instanceof Timestamp) || Date.now() - data.createdAt.toMillis() > FRESH_MS) return null;
    transaction.update(ref, { pushedAt: Timestamp.now() });
    return { type: data.type, title: data.title, body: data.body, link: data.link } as Alert;
  });
  if (!alert || body.to === uid) return { sent: 0 };

  const dealId = alert.link.match(/^\/deals\/([A-Za-z0-9_-]+)$/)?.[1];
  const people: unknown = dealId && (await db.doc(`deals/${dealId}`).get()).get("participants");
  if (!Array.isArray(people) || !people.includes(uid) || !people.includes(body.to)) return { sent: 0 };
  if (await hasBlocked(body.to, uid)) return { sent: 0 };

  return { sent: await push(body.to, body.id, alert) };
});
