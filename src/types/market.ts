import type { UserLocation } from "./user";

/** How the owner will part with a listing. `either` means swap or give away. */
export type ListingType = "swap" | "give" | "either";

export type ListingCondition = "new" | "like_new" | "good" | "fair";

/**
 * Listing lifecycle. `paused` hides a listing without removing it; `removed`
 * is a soft delete so past deals still read correctly. `sold` is only on items
 * bought before selling between members ended.
 */
export type ListingStatus = "draft" | "active" | "paused" | "reserved" | "swapped" | "given" | "sold" | "removed";

/** Owner details copied onto each listing so feed cards need no lookups. */
export type ListingOwner = {
  displayName: string;
  photoUrl: string | null;
};

/** A thing someone is offering, mirrored from `listings/{id}`. See firebase/SCHEMA.md. */
export type Listing = {
  id: string;
  ownerId: string;
  owner: ListingOwner;
  title: string;
  description: string;
  categoryId: string;
  condition: ListingCondition;
  photos: string[];
  /**
   * `null` on an item listed only for sale, before selling ended: nobody can
   * respond to it until its owner chooses again.
   */
  type: ListingType | null;
  /** What the owner would like for it, if they said. Always `null` for a give-away. */
  wantInReturn: string | null;
  location: UserLocation;
  status: ListingStatus;
  /** People who opened it, once a day each. Counted by the server. */
  views: number;
  /** Shown first on Browse until then; paid for with coins. */
  featuredUntil: Date | null;
  /** The deal that has reserved this listing, while reserved or after completion. */
  dealId: string | null;
  createdAt: Date | null;
  updatedAt: Date | null;
};

/** Fields the owner edits on the listing form. */
export type ListingDraft = Pick<
  Listing,
  "title" | "description" | "categoryId" | "condition" | "photos" | "wantInReturn" | "location"
> & { type: ListingType };

/**
 * Someone's response to a listing. `swap` offers an item back, `give` asks for
 * it free. `buy` is only on requests made before selling between members ended;
 * those can still be finished.
 */
export type DealKind = "swap" | "give" | "buy";

/**
 * - pending: a response waiting for the owner to pick
 * - countered: the owner asked for a different item; waiting for the requester
 * - accepted: the owner picked this person; items reserved, chat open
 * - declined / expired / cancelled: closed without a handover
 * - completed: both sides marked it done
 */
export type DealStatus = "pending" | "countered" | "accepted" | "declined" | "expired" | "cancelled" | "completed";

/** The parts of a listing a deal shows without loading it. */
export type ListingSnapshot = {
  id: string;
  title: string;
  photo: string | null;
};

export type DealCounter = {
  listing: ListingSnapshot;
  note: string | null;
};

export type DealPerson = { displayName: string; photoUrl: string | null };

export type Deal = {
  id: string;
  kind: DealKind;
  status: DealStatus;
  /** The listing that was asked for, owned by `ownerId`. */
  listing: ListingSnapshot;
  ownerId: string;
  requesterId: string;
  participants: string[];
  people: Record<string, DealPerson>;
  /** For swaps: the requester's item offered in return. */
  offered: ListingSnapshot | null;
  /** Every listing this deal reserves, for queries and rules. */
  listingIds: string[];
  /** Why the requester should get it. Older offers may have none. */
  note: string | null;
  counter: DealCounter | null;
  /** Old buy requests only: whole rupees, paid at the meet-up. */
  price: number | null;
  doneBy: string[];
  ratedBy: string[];
  cancelledBy: string | null;
  lastMessage: { text: string; senderId: string; at: Date | null } | null;
  expiresAt: Date | null;
  firstDoneAt: Date | null;
  createdAt: Date | null;
  updatedAt: Date | null;
};

export type ChatMessage = {
  id: string;
  senderId: string;
  text: string;
  createdAt: Date | null;
};

export type Rating = {
  id: string;
  dealId: string;
  raterId: string;
  rateeId: string;
  raterName: string;
  stars: number;
  review: string | null;
  createdAt: Date | null;
};

export type NotificationType =
  | "deal_new"
  | "deal_accepted"
  | "deal_declined"
  | "deal_countered"
  | "deal_cancelled"
  | "message"
  | "done_reminder"
  | "rate_request"
  | "rated_you"
  /** The rest are written by the server. */
  | "offer_expiring"
  | "meet_reminder"
  | "item_match"
  | "scratch_card"
  | "order_new"
  | "order_update"
  | "post_comment"
  | "brand_update";

/** For the item's owner, mirrored from `listingStats/{listingId}`. */
export type ListingStats = { views: number; saves: number; /** Views by day in India, e.g. "2026-12-24". */ days: Record<string, number> };

/** A row of a city's Trending list, worked out by the server. */
export type TrendingItem = {
  id: string;
  ownerId: string;
  title: string;
  photo: string | null;
  views: number;
  /** In the last 48 hours. */
  responses: number;
  move: "up" | "down" | "same" | "new";
};

export type AppNotification = {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  link: string;
  fromUid: string;
  read: boolean;
  createdAt: Date | null;
};

export type ReportTarget = "listing" | "user" | "product" | "brand" | "order" | "post" | "comment";

export type ReportReason = "scam" | "prohibited" | "offensive" | "no_show" | "other";

export type Report = {
  id: string;
  reporterId: string;
  targetType: ReportTarget;
  targetId: string;
  targetLabel: string;
  reason: ReportReason;
  details: string | null;
  status: "open" | "resolved" | "dismissed";
  createdAt: Date | null;
};
