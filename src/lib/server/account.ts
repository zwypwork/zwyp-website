import "server-only";
import { FieldPath, FieldValue, Timestamp, type DocumentReference, type Query, type QueryDocumentSnapshot } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "./firebase-admin";
import { DAY, Refused } from "./market";
import { alertOnce } from "./push";
import { abandonOrder } from "./shop";

/**
 * Closing an account for good. Google Play and the App Store both ask for it,
 * and the privacy policy says what goes and what stays:
 *
 * - Gone at once: the profile, items, posts, comments, likes, messages, coins,
 *   saved items, phones and the sign-in itself.
 * - Kept without the name: deals and ratings, which belong to the other person too.
 * - Kept as they are: orders, for tax law. Messages too, for 180 days, when
 *   somebody's report about this member is still open.
 */
const closedRef = (uid: string) => adminDb().doc(`deletedAccounts/${uid}`);

const GONE = "Former member";
const TEAM = "zwyp";
const KEEP_FOR_REPORT = 180 * DAY;

/** Runs through everything a query finds, a page at a time. */
async function forEach(query: Query, work: (doc: QueryDocumentSnapshot) => Promise<unknown>) {
  const ordered = query.orderBy(FieldPath.documentId()).limit(200);
  let last: QueryDocumentSnapshot | undefined;
  for (;;) {
    const page = (await (last ? ordered.startAfter(last) : ordered).get()).docs;
    for (let start = 0; start < page.length; start += 20) await Promise.all(page.slice(start, start + 20).map(work));
    if (page.length < 200) return;
    last = page[page.length - 1];
  }
}

const remove = (doc: { ref: DocumentReference }) => doc.ref.delete();
const removeWithin = (doc: { ref: DocumentReference }) => adminDb().recursiveDelete(doc.ref);

/** Money is still moving: that has to end first, or someone loses out. */
async function refuseWhileOrdersRun(uid: string) {
  const orders = adminDb().collection("orders");
  const unpaid = await orders.where("buyerId", "==", uid).where("status", "==", "awaiting_payment").get();
  for (const order of unpaid.docs) await abandonOrder(uid, order.id);

  const running = (order: QueryDocumentSnapshot) =>
    ["awaiting_payment", "placed", "packed", "sent"].includes(order.get("status")) || order.get("refund") === "due";
  const [bought, sold] = await Promise.all([orders.where("buyerId", "==", uid).get(), orders.where("brandId", "==", uid).get()]);
  const waiting = bought.docs.find(running);
  if (waiting) {
    throw new Refused(`Your order ${waiting.get("number")} isn't finished yet. Delete your account once it has arrived or the refund is done.`);
  }
  const owed = sold.docs.find(running);
  if (owed) throw new Refused(`Order ${owed.get("number")} from your shop isn't finished yet. Deliver or cancel it first.`);
}

/** Ends a deal that is still going and puts the other person's item back on Browse. */
async function endDeal(uid: string, deal: QueryDocumentSnapshot) {
  const db = adminDb();
  const before = await db.runTransaction(async (transaction) => {
    const data = (await transaction.get(deal.ref)).data();
    if (!data || !["pending", "countered", "accepted"].includes(data.status)) return null;
    const ids: string[] = data.status === "accepted" ? data.listingIds : [];
    const items = ids.length ? await transaction.getAll(...ids.map((id) => db.doc(`listings/${id}`))) : [];
    for (const item of items) {
      if (item.exists && item.get("dealId") === deal.id) {
        transaction.update(item.ref, { status: "active", dealId: null, updatedAt: Timestamp.now() });
      }
    }
    transaction.update(deal.ref, { status: "cancelled", cancelledBy: uid, updatedAt: Timestamp.now() });
    return data;
  });
  const other = before?.participants.find((id: string) => id !== uid);
  if (!before || !other) return;
  const theirs = before.ownerId === other ? before.listing : before.offered;
  await alertOnce(other, `closed_${deal.id}`, TEAM, {
    type: "deal_cancelled",
    title: "A member left Zwyp",
    body:
      before.status === "accepted"
        ? `The deal for ${before.listing.title} is off.${theirs ? ` Your ${theirs.title} is no longer reserved.` : ""}`
        : `The offer for ${before.listing.title} is closed.`,
    link: `/deals/${deal.id}`,
  });
}

/** Takes the member out of a deal the other person still has in their history. */
async function forgetInDeal(uid: string, deal: QueryDocumentSnapshot, keepWords: boolean) {
  const data = deal.data();
  const asked = data.requesterId === uid;
  await deal.ref.update({
    [`people.${uid}`]: { displayName: GONE, photoUrl: null },
    ...(data.ownerId === uid ? { "listing.photo": null } : {}),
    ...(asked && data.offered ? { "offered.photo": null } : {}),
    ...(asked && data.counter ? { "counter.listing.photo": null } : {}),
    ...(asked && !keepWords ? { note: null } : {}),
    ...(data.lastMessage?.senderId === uid && !keepWords ? { lastMessage: null } : {}),
  });
  if (!keepWords) await removeMessages(uid, deal.ref);
}

const removeMessages = (uid: string, chat: DocumentReference) => forEach(chat.collection("messages").where("senderId", "==", uid), remove);

/** Whether someone's report about the member or one of their items is still open. */
async function beingLookedInto(uid: string, listingIds: string[]) {
  const targets = [uid, ...listingIds];
  for (let start = 0; start < targets.length; start += 30) {
    const reports = await adminDb().collection("reports").where("targetId", "in", targets.slice(start, start + 30)).get();
    if (reports.docs.some((report) => report.get("status") === "open")) return true;
  }
  return false;
}

/**
 * Closes the caller's account. Every step can run twice, and the sign-in goes
 * last, so if something fails halfway the member can simply try again.
 */
export async function deleteAccount(uid: string) {
  const db = adminDb();
  if ((await db.doc(`admins/${uid}`).get()).exists) throw new Refused("This is a Zwyp team account. Ask the team to remove it first.", 403);
  await refuseWhileOrdersRun(uid);

  const listings = await db.collection("listings").where("ownerId", "==", uid).select().get();
  const keepWords = await beingLookedInto(uid, listings.docs.map((listing) => listing.id));
  // From here on the rules refuse a new profile for this sign-in, so an open
  // app or tab can't bring the account back while it is being cleared.
  await closedRef(uid).set({
    at: Timestamp.now(),
    // Photos can only be taken off Cloudinary by hand. The admin's Deleted accounts page tracks it.
    photosRemoved: false,
    clearAfter: keepWords ? Timestamp.fromMillis(Date.now() + KEEP_FOR_REPORT) : null,
  });

  const deals = db.collection("deals").where("participants", "array-contains", uid);
  await forEach(deals, (deal) => endDeal(uid, deal));
  await forEach(deals, (deal) => forgetInDeal(uid, deal, keepWords));

  for (const listing of listings.docs) await Promise.all([remove(listing), db.doc(`listingStats/${listing.id}`).delete()]);

  await forEach(db.collection("posts").where("authorId", "==", uid), removeWithin);
  await forEach(db.collectionGroup("comments").where("authorId", "==", uid), (comment) => takeOff(comment, "comments", comment.get("status") === "live"));
  await forEach(db.collectionGroup("likes").where("uid", "==", uid), (like) => takeOff(like, "likes", true));

  await forEach(db.collection("ratings").where("raterId", "==", uid), (rating) => rating.ref.update({ raterName: GONE }));
  await forEach(db.collection("ratings").where("rateeId", "==", uid), remove);

  // The Shop, for shoppers and brands. Orders stay.
  await forEach(db.collection("brandReviews").where("buyerId", "==", uid), (review) => review.ref.update({ buyerName: GONE }));
  await forEach(db.collection("brandReviews").where("brandId", "==", uid), remove);
  await forEach(db.collection("products").where("brandId", "==", uid), remove);
  if (!keepWords) await forEach(db.collection("brandChats").where("participants", "array-contains", uid), removeWithin);
  await Promise.all([db.doc(`brands/${uid}`).delete(), db.doc(`brandPrivate/${uid}`).delete()]);

  // Coins.
  await forEach(db.collection("coinLedger").where("uid", "==", uid), remove);
  await forEach(db.collection("scratchCards").where("uid", "==", uid), (card) => Promise.all([remove(card), db.doc(`cardPrizes/${card.id}`).delete()]));
  await db.doc(`wallets/${uid}`).delete();

  // Alerts others got with this member's name in them, then their phones.
  await forEach(db.collectionGroup("notifications").where("fromUid", "==", uid), remove);
  await forEach(db.collection("devices").where("uid", "==", uid), remove);
  await db.doc(`matchRhythm/${uid}`).delete();

  // The profile with everything under it, then the sign-in.
  await db.recursiveDelete(db.doc(`users/${uid}`));
  await adminAuth()
    .deleteUser(uid)
    .catch((error) => {
      if ((error as { code?: string }).code !== "auth/user-not-found") throw error;
    });
  return { ok: true };
}

/** Removes a comment or like and lowers the post's count with it. */
async function takeOff(doc: QueryDocumentSnapshot, count: "comments" | "likes", counted: boolean) {
  const post = doc.ref.parent.parent!;
  await adminDb().runTransaction(async (transaction) => {
    const [entry, parent] = await transaction.getAll(doc.ref, post);
    if (!entry.exists) return;
    transaction.delete(doc.ref);
    if (parent.exists && counted) transaction.update(post, { [count]: FieldValue.increment(-1) });
  });
}

/** Daily: clears the messages that were only kept for a report. */
export async function clearKeptMessages(now = Date.now()) {
  const db = adminDb();
  const due = await db.collection("deletedAccounts").where("clearAfter", "<=", Timestamp.fromMillis(now)).limit(20).get();
  for (const account of due.docs) {
    await forEach(db.collection("deals").where("participants", "array-contains", account.id), (deal) => forgetInDeal(account.id, deal, false));
    await forEach(db.collection("brandChats").where("participants", "array-contains", account.id), removeWithin);
    await account.ref.update({ clearAfter: null });
  }
  return due.size;
}
