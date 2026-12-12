import {
  addDoc,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
} from "firebase/firestore";
import type { ChatMessage, Deal, DealStatus, Listing, ListingSnapshot } from "@/types/market";
import type { UserProfile } from "@/types/user";
import { firebase } from "./client";
import { toDate } from "./convert";
import { listingRef, snapshotOf } from "./listings";
import { notify } from "./notifications";

const DEALS = "deals";
const OFFER_HOURS = 48;

/** Statuses where the deal still needs an answer or a meet-up. */
export const OPEN_STATUSES: DealStatus[] = ["pending", "countered", "accepted"];

function dealsCol() {
  return collection(firebase().db, DEALS);
}

function dealRef(id: string) {
  return doc(firebase().db, DEALS, id);
}

function messagesCol(dealId: string) {
  return collection(firebase().db, DEALS, dealId, "messages");
}

function toSnapshot(data: DocumentData | null | undefined): ListingSnapshot | null {
  if (!data) return null;
  return { id: data.id, title: data.title, photo: data.photo ?? null, price: data.price ?? null };
}

function toDeal(id: string, data: DocumentData): Deal {
  return {
    id,
    kind: data.kind,
    status: data.status,
    listing: toSnapshot(data.listing)!,
    ownerId: data.ownerId,
    requesterId: data.requesterId,
    participants: data.participants ?? [],
    people: data.people ?? {},
    offered: toSnapshot(data.offered),
    listingIds: data.listingIds ?? [],
    note: data.note ?? null,
    counter: data.counter ? { listing: toSnapshot(data.counter.listing)!, note: data.counter.note ?? null } : null,
    price: data.price ?? null,
    doneBy: data.doneBy ?? [],
    ratedBy: data.ratedBy ?? [],
    cancelledBy: data.cancelledBy ?? null,
    lastMessage: data.lastMessage
      ? { text: data.lastMessage.text, senderId: data.lastMessage.senderId, at: toDate(data.lastMessage.at) }
      : null,
    expiresAt: toDate(data.expiresAt),
    firstDoneAt: toDate(data.firstDoneAt),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

function expiryFromNow() {
  return Timestamp.fromMillis(Date.now() + OFFER_HOURS * 60 * 60 * 1000);
}

/** Pending and countered deals past their 48 hours read as expired, even before anyone records it. */
export function effectiveStatus(deal: Deal, now = Date.now()): DealStatus {
  if ((deal.status === "pending" || deal.status === "countered") && deal.expiresAt && deal.expiresAt.getTime() < now) {
    return "expired";
  }
  return deal.status;
}

export function otherParty(deal: Deal, uid: string) {
  const otherId = deal.ownerId === uid ? deal.requesterId : deal.ownerId;
  return { uid: otherId, ...(deal.people[otherId] ?? { displayName: "Member", photoUrl: null }) };
}

function dealLink(id: string) {
  return `/deals/${id}`;
}

// ---------------------------------------------------------------- creating

type NewDeal = {
  kind: "swap" | "buy";
  target: Listing;
  offered: Listing | null;
  note: string | null;
  me: UserProfile;
};

export async function createDeal({ kind, target, offered, note, me }: NewDeal) {
  const ref = await addDoc(dealsCol(), {
    kind,
    status: "pending",
    listing: snapshotOf(target),
    ownerId: target.ownerId,
    requesterId: me.uid,
    participants: [me.uid, target.ownerId],
    people: {
      [me.uid]: { displayName: me.displayName, photoUrl: me.photoUrl },
      [target.ownerId]: { displayName: target.owner.displayName, photoUrl: target.owner.photoUrl },
    },
    offered: kind === "swap" && offered ? snapshotOf(offered) : null,
    listingIds: kind === "swap" && offered ? [target.id, offered.id] : [target.id],
    note: note?.trim() ? note.trim().slice(0, 300) : null,
    counter: null,
    price: kind === "buy" ? target.price : null,
    doneBy: [],
    ratedBy: [],
    cancelledBy: null,
    lastMessage: null,
    expiresAt: expiryFromNow(),
    firstDoneAt: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await notify(target.ownerId, me.uid, {
    type: "deal_new",
    title: kind === "swap" ? `${me.displayName} wants to swap` : `${me.displayName} wants to buy`,
    body:
      kind === "swap" && offered
        ? `${offered.title} for ${target.title}`
        : `${target.title} for ₹${target.price?.toLocaleString("en-IN")}`,
    link: dealLink(ref.id),
  });

  return ref.id;
}

// --------------------------------------------------------------- answering

/**
 * Accepts a pending deal (owner) or a counter (requester), reserving every
 * listing in it. Other open offers on those items can no longer go through,
 * so the ones this member is part of are closed and the other person told.
 */
export async function acceptDeal(deal: Deal, me: UserProfile, myDeals: Deal[] = []) {
  const batch = writeBatch(firebase().db);
  const takingCounter = deal.status === "countered" && deal.counter;
  const listingIds = takingCounter ? [deal.listing.id, deal.counter!.listing.id] : deal.listingIds;

  batch.update(dealRef(deal.id), {
    status: "accepted",
    ...(takingCounter ? { offered: deal.counter!.listing, listingIds } : {}),
    updatedAt: serverTimestamp(),
  });
  for (const id of listingIds) {
    batch.update(listingRef(id), { status: "reserved", dealId: deal.id, updatedAt: serverTimestamp() });
  }
  await batch.commit();

  const other = otherParty(deal, me.uid);
  await notify(other.uid, me.uid, {
    type: "deal_accepted",
    title: "Offer accepted",
    body: `${deal.listing.title} is reserved for you. Agree a time to meet.`,
    link: dealLink(deal.id),
  });

  const reserved = new Set(listingIds);
  const competing = myDeals.filter((other) => other.id !== deal.id && offerItems(other).some((id) => reserved.has(id)));
  await closeOffers(competing, me, "went to another deal");
}

export async function declineDeal(deal: Deal, me: UserProfile) {
  await updateDoc(dealRef(deal.id), { status: "declined", updatedAt: serverTimestamp() });
  const other = otherParty(deal, me.uid);
  await notify(other.uid, me.uid, {
    type: "deal_declined",
    title: `${me.displayName} declined`,
    body: deal.status === "countered" ? "They passed on your counter." : `Your request for ${deal.listing.title} was declined.`,
    link: dealLink(deal.id),
  });
}

/** The owner asks for a different item from the requester instead. */
export async function counterDeal(deal: Deal, me: UserProfile, wanted: Listing, note: string | null) {
  await updateDoc(dealRef(deal.id), {
    status: "countered",
    counter: { listing: snapshotOf(wanted), note: note?.trim() ? note.trim().slice(0, 300) : null },
    expiresAt: expiryFromNow(),
    updatedAt: serverTimestamp(),
  });
  await notify(deal.requesterId, me.uid, {
    type: "deal_countered",
    title: `${me.displayName} made a counter offer`,
    body: `They'd rather have your ${wanted.title}.`,
    link: dealLink(deal.id),
  });
}

/** Withdraws an open request, or calls off an accepted deal and frees its listings. */
export async function cancelDeal(deal: Deal, me: UserProfile) {
  const batch = writeBatch(firebase().db);
  batch.update(dealRef(deal.id), { status: "cancelled", cancelledBy: me.uid, updatedAt: serverTimestamp() });
  if (deal.status === "accepted") {
    for (const id of deal.listingIds) {
      batch.update(listingRef(id), { status: "active", dealId: null, updatedAt: serverTimestamp() });
    }
  }
  await batch.commit();

  const other = otherParty(deal, me.uid);
  await notify(other.uid, me.uid, {
    type: "deal_cancelled",
    title: `${me.displayName} called it off`,
    body: `The deal for ${deal.listing.title} was cancelled.`,
    link: dealLink(deal.id),
  });
}

// ---------------------------------------------------------- closing offers

/** Every listing an offer involves, the counter's item included. */
function offerItems(deal: Deal) {
  return [...new Set([deal.listing.id, ...deal.listingIds, ...(deal.counter ? [deal.counter.listing.id] : [])])];
}

function isOpenOffer(deal: Deal, now = Date.now()) {
  const status = effectiveStatus(deal, now);
  return status === "pending" || status === "countered";
}

/**
 * Closes open offers that can no longer go through and tells the other person.
 * `why` finishes "Your offer was closed because an item in it …".
 */
async function closeOffers(deals: Deal[], me: UserProfile, why: string) {
  for (const deal of deals.filter((d) => isOpenOffer(d))) {
    try {
      await updateDoc(dealRef(deal.id), { status: "cancelled", cancelledBy: me.uid, updatedAt: serverTimestamp() });
    } catch (error) {
      // Already answered, expired or closed by the other side: nothing to do.
      console.warn("Offer not closed", deal.id, error);
      continue;
    }
    const other = otherParty(deal, me.uid);
    await notify(other.uid, me.uid, {
      type: "deal_cancelled",
      title: `Offer for ${deal.listing.title} closed`,
      body: `An item in it ${why}, so it can't go through. Your items are still listed.`,
      link: dealLink(deal.id),
    });
  }
}

/** Item states an open offer can wait on. Paused items keep their offers until resumed. */
const OFFER_CAN_WAIT = ["active", "paused"];

/**
 * Closes this member's open offers that involve one of their own items that
 * is no longer available (in another deal, swapped, sold or removed). Covers
 * an accept that happened on the other person's side.
 */
export async function closeStuckOffers(myDeals: Deal[], myListings: Listing[], me: UserProfile) {
  const unavailable = new Map(
    myListings.filter((item) => !OFFER_CAN_WAIT.includes(item.status)).map((item) => [item.id, item]),
  );
  const stuck = myDeals.filter(
    (deal) =>
      isOpenOffer(deal) &&
      offerItems(deal).some((id) => {
        const item = unavailable.get(id);
        return item && item.dealId !== deal.id;
      }),
  );
  await closeOffers(stuck, me, "is no longer available");
}

// ---------------------------------------------------------- deleting items

/** Open offers (not yet accepted, not expired) that involve this item. */
export function openOffersFor(listingId: string, deals: Deal[], now = Date.now()) {
  return deals.filter((deal) => {
    const status = effectiveStatus(deal, now);
    if (status !== "pending" && status !== "countered") return false;
    return deal.listingIds.includes(listingId) || deal.listing.id === listingId || deal.counter?.listing.id === listingId;
  });
}

/**
 * Deletes a listing and, in the same write, closes every open offer that
 * involves it, then tells the other person. Their own items were never
 * reserved by an open offer, so they stay on Browse.
 */
export async function removeListingAndCloseOffers(listing: Listing, deals: Deal[], me: UserProfile) {
  const offers = openOffersFor(listing.id, deals);
  const batch = writeBatch(firebase().db);
  for (const deal of offers) {
    batch.update(dealRef(deal.id), { status: "cancelled", cancelledBy: me.uid, updatedAt: serverTimestamp() });
  }
  batch.update(listingRef(listing.id), { status: "removed", updatedAt: serverTimestamp() });
  await batch.commit();

  await Promise.all(
    offers.map((deal) => {
      const other = otherParty(deal, me.uid);
      return notify(other.uid, me.uid, {
        type: "deal_cancelled",
        title: `${me.displayName} deleted ${listing.title}`,
        body:
          deal.ownerId === me.uid
            ? `Your offer for ${listing.title} was closed because they deleted it. Your items are still listed.`
            : `Their item ${listing.title} was deleted, so the offer was closed. Your ${deal.listing.title} is still listed.`,
        link: dealLink(deal.id),
      });
    }),
  );
  return offers.length;
}

// ------------------------------------------------------------ reservations

/** The only deal states that should keep an item off Browse. */
const HOLDS_ITEMS: DealStatus[] = ["accepted", "completed"];

/**
 * Puts the member's own items back on Browse when they are still marked
 * reserved but their deal ended without a swap (cancelled, declined,
 * expired). Guards against a release that didn't go through when the deal
 * closed. Items whose deal can't be read are left as they are.
 */
export async function releaseStaleReservations(myListings: Listing[]) {
  for (const item of myListings) {
    if (item.status !== "reserved") continue;
    if (item.dealId) {
      try {
        const snapshot = await getDoc(dealRef(item.dealId));
        if (snapshot.exists() && HOLDS_ITEMS.includes(snapshot.data().status)) continue;
      } catch {
        continue;
      }
    }
    await updateDoc(listingRef(item.id), { status: "active", dealId: null, updatedAt: serverTimestamp() }).catch((error) =>
      console.warn("Reserved item not released", item.id, error),
    );
  }
}

/**
 * For cancelled deals the member took part in: releases the other person's
 * item too if it is still held for that deal, so it reappears for everyone
 * without waiting for its owner to come back.
 */
export async function releaseCancelledDealItems(deals: Deal[], uid: string) {
  for (const deal of deals) {
    if (deal.status !== "cancelled") continue;
    for (const id of deal.listingIds) {
      try {
        const snapshot = await getDoc(listingRef(id));
        const data = snapshot.data();
        if (!data || data.ownerId === uid || data.status !== "reserved" || data.dealId !== deal.id) continue;
        await updateDoc(listingRef(id), { status: "active", dealId: null, updatedAt: serverTimestamp() });
      } catch (error) {
        console.warn("Item from a cancelled deal not released", id, error);
      }
    }
  }
}

/** Records an expiry that has already happened, so lists stay accurate. */
export async function recordExpiry(deal: Deal) {
  await updateDoc(dealRef(deal.id), { status: "expired", updatedAt: serverTimestamp() });
}

/** Marks the meet-up done for one side; the second confirmation completes the deal. */
export async function markDealDone(deal: Deal, me: UserProfile) {
  const bothDone = deal.doneBy.some((uid) => uid !== me.uid);
  const batch = writeBatch(firebase().db);

  if (bothDone) {
    batch.update(dealRef(deal.id), {
      status: "completed",
      doneBy: arrayUnion(me.uid),
      updatedAt: serverTimestamp(),
    });
    const finalStatus = deal.kind === "swap" ? "swapped" : "sold";
    for (const id of deal.listingIds) {
      batch.update(listingRef(id), { status: finalStatus, updatedAt: serverTimestamp() });
    }
  } else {
    batch.update(dealRef(deal.id), {
      doneBy: arrayUnion(me.uid),
      ...(deal.firstDoneAt ? {} : { firstDoneAt: serverTimestamp() }),
      updatedAt: serverTimestamp(),
    });
  }
  await batch.commit();

  const other = otherParty(deal, me.uid);
  await notify(
    other.uid,
    me.uid,
    bothDone
      ? {
          type: "rate_request",
          title: `Swap complete with ${me.displayName}`,
          body: "Rate how it went.",
          link: dealLink(deal.id),
        }
      : {
          type: "done_reminder",
          title: `${me.displayName} marked it done`,
          body: `Tap Mark as done to finish the ${deal.listing.title} deal.`,
          link: dealLink(deal.id),
        },
  );
}

// ---------------------------------------------------------------- reading

export function subscribeDeal(id: string, onChange: (deal: Deal | null) => void, onError: (error: Error) => void) {
  return onSnapshot(
    dealRef(id),
    (snapshot) => onChange(snapshot.exists() ? toDeal(snapshot.id, snapshot.data()) : null),
    onError,
  );
}

/** Every deal the member is part of, newest activity first. */
export function subscribeMemberDeals(uid: string, onChange: (deals: Deal[]) => void, onError: (error: Error) => void) {
  let received: Deal[] | null = null;
  let sent: Deal[] | null = null;

  const emit = () => {
    if (received === null || sent === null) return;
    const merged = [...received, ...sent].sort(
      (a, b) => (b.updatedAt?.getTime() ?? Date.now()) - (a.updatedAt?.getTime() ?? Date.now()),
    );
    onChange(merged);
  };

  const unsubscribeReceived = onSnapshot(
    query(dealsCol(), where("ownerId", "==", uid), orderBy("updatedAt", "desc"), limit(100)),
    (snapshot) => {
      received = snapshot.docs.map((item) => toDeal(item.id, item.data()));
      emit();
    },
    onError,
  );
  const unsubscribeSent = onSnapshot(
    query(dealsCol(), where("requesterId", "==", uid), orderBy("updatedAt", "desc"), limit(100)),
    (snapshot) => {
      sent = snapshot.docs.map((item) => toDeal(item.id, item.data()));
      emit();
    },
    onError,
  );

  return () => {
    unsubscribeReceived();
    unsubscribeSent();
  };
}

/** The member's own open request for a listing, if any. */
export async function findMyOpenDeal(listingId: string, uid: string) {
  const snapshot = await getDocs(
    query(dealsCol(), where("requesterId", "==", uid), where("listing.id", "==", listingId)),
  );
  const deals = snapshot.docs.map((item) => toDeal(item.id, item.data()));
  return deals.find((deal) => OPEN_STATUSES.includes(effectiveStatus(deal))) ?? null;
}

// -------------------------------------------------------------------- chat

export function subscribeMessages(
  dealId: string,
  onChange: (messages: ChatMessage[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    query(messagesCol(dealId), orderBy("createdAt", "asc"), limit(500)),
    (snapshot) =>
      onChange(
        snapshot.docs.map((item) => {
          const data = item.data({ serverTimestamps: "estimate" });
          return { id: item.id, senderId: data.senderId, text: data.text, createdAt: toDate(data.createdAt) };
        }),
      ),
    onError,
  );
}

export async function sendMessage(deal: Deal, me: UserProfile, text: string) {
  const body = text.trim().slice(0, 1000);
  if (!body) return;
  const batch = writeBatch(firebase().db);
  batch.set(doc(messagesCol(deal.id)), { senderId: me.uid, text: body, createdAt: serverTimestamp() });
  batch.update(dealRef(deal.id), {
    lastMessage: { text: body.slice(0, 140), senderId: me.uid, at: serverTimestamp() },
    updatedAt: serverTimestamp(),
  });
  await batch.commit();

  const other = otherParty(deal, me.uid);
  await notify(other.uid, me.uid, {
    type: "message",
    title: "New message",
    body: `${me.displayName}: ${body}`.slice(0, 140),
    link: dealLink(deal.id),
  });
}
