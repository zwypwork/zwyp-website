import {
  addDoc,
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type DocumentData,
} from "firebase/firestore";
import { categoryLabel } from "@/lib/data/categories";
import type { Listing, ListingDraft, ListingSnapshot, ListingStatus, ListingType } from "@/types/market";
import type { UserProfile } from "@/types/user";
import { firebase } from "./client";
import { toDate } from "./convert";
import { pushListing } from "./push";

const LISTINGS = "listings";

/** How many recent listings the feed loads before filtering on the device. */
const FEED_SIZE = 200;

function listingsCol() {
  return collection(firebase().db, LISTINGS);
}

export function listingRef(id: string) {
  return doc(firebase().db, LISTINGS, id);
}

/**
 * Items listed before selling ended: "swap or sell" carries on as a swap, and
 * "sell" has no type until its owner chooses one.
 */
function toType(stored: unknown): ListingType | null {
  if (stored === "sell") return null;
  return stored === "give" || stored === "either" ? stored : "swap";
}

export function toListing(id: string, data: DocumentData): Listing {
  return {
    id,
    ownerId: data.ownerId,
    owner: { displayName: data.owner?.displayName ?? "", photoUrl: data.owner?.photoUrl ?? null },
    title: data.title ?? "",
    description: data.description ?? "",
    categoryId: data.categoryId ?? "other",
    condition: data.condition ?? "good",
    photos: data.photos ?? [],
    type: toType(data.type),
    wantInReturn: data.wantInReturn ?? null,
    location: data.location,
    status: data.status ?? "active",
    views: data.views ?? 0,
    featuredUntil: toDate(data.featuredUntil),
    dealId: data.dealId ?? null,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

/** Lower-case words used for search on the device. */
function searchText(draft: ListingDraft) {
  return [draft.title, categoryLabel(draft.categoryId), draft.wantInReturn ?? ""]
    .join(" ")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .slice(0, 400);
}

/** Tidies the text and keeps only the fields that match the listing type. */
function normalise(draft: ListingDraft) {
  return {
    ...draft,
    title: draft.title.trim(),
    description: draft.description.trim(),
    wantInReturn: draft.type === "give" ? null : draft.wantInReturn?.trim() || null,
    // Members no longer sell to each other; clears the price on items that had one.
    price: null,
  };
}

export function snapshotOf(listing: Listing): ListingSnapshot {
  return { id: listing.id, title: listing.title, photo: listing.photos[0] ?? null };
}

export async function createListing(owner: UserProfile, draft: ListingDraft, status: "active" | "draft") {
  const clean = normalise(draft);
  const ref = await addDoc(listingsCol(), {
    ...clean,
    ownerId: owner.uid,
    owner: { displayName: owner.displayName, photoUrl: owner.photoUrl },
    status,
    dealId: null,
    searchText: searchText(clean),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  if (status === "active") void pushListing(ref.id);
  return ref.id;
}

export async function updateListing(id: string, owner: UserProfile, draft: ListingDraft, status?: ListingStatus) {
  const clean = normalise(draft);
  await updateDoc(listingRef(id), {
    ...clean,
    owner: { displayName: owner.displayName, photoUrl: owner.photoUrl },
    searchText: searchText(clean),
    ...(status ? { status } : {}),
    updatedAt: serverTimestamp(),
  });
  // Only the first time an item goes live tells anyone; the server keeps count.
  if (status === "active") void pushListing(id);
}

/** Publish, pause or remove. Reserved and finished listings change through their deal. */
export async function setListingStatus(id: string, status: "draft" | "active" | "paused" | "removed") {
  await updateDoc(listingRef(id), { status, updatedAt: serverTimestamp() });
}

export function subscribeListing(id: string, onChange: (listing: Listing | null) => void, onError: (error: Error) => void) {
  return onSnapshot(
    listingRef(id),
    (snapshot) => onChange(snapshot.exists() ? toListing(snapshot.id, snapshot.data()) : null),
    onError,
  );
}

/**
 * Newest active listings, kept live: new items appear without a reload. The
 * feed and dashboard filter and rank them on the device.
 */
export function subscribeActiveListings(onChange: (listings: Listing[]) => void, onError: (error: Error) => void) {
  return onSnapshot(
    query(listingsCol(), where("status", "==", "active"), orderBy("createdAt", "desc"), limit(FEED_SIZE)),
    (snapshot) => onChange(snapshot.docs.map((item) => toListing(item.id, item.data()))),
    onError,
  );
}

/** Listing states anyone signed in may see on another member's profile. */
const PUBLIC_STATUSES: ListingStatus[] = ["active", "reserved", "swapped", "given", "sold"];

/**
 * Another member's listings that others may see, newest first. Their drafts,
 * paused and removed items are private (the rules refuse them).
 */
export function subscribePublicMemberListings(
  uid: string,
  onChange: (listings: Listing[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    query(listingsCol(), where("ownerId", "==", uid), where("status", "in", PUBLIC_STATUSES), orderBy("createdAt", "desc")),
    (snapshot) => onChange(snapshot.docs.map((item) => toListing(item.id, item.data()))),
    onError,
  );
}

/** Several items at once. Ones the member may not see any more are left out. */
export async function fetchListings(ids: string[]): Promise<Listing[]> {
  const found = await Promise.all(
    ids.map((id) =>
      getDoc(listingRef(id)).then(
        (snapshot) => (snapshot.exists() ? toListing(snapshot.id, snapshot.data()) : null),
        () => null,
      ),
    ),
  );
  return found.filter((item) => item !== null);
}

/** All of the signed-in member's own listings, newest first. */
export function subscribeMemberListings(
  uid: string,
  onChange: (listings: Listing[]) => void,
  onError: (error: Error) => void,
) {
  return onSnapshot(
    query(listingsCol(), where("ownerId", "==", uid), orderBy("createdAt", "desc")),
    (snapshot) => onChange(snapshot.docs.map((item) => toListing(item.id, item.data()))),
    onError,
  );
}
