import type { Deal, DealStatus, Listing, ListingCondition, ListingStatus, ListingType } from "@/types/market";
import type { UserLocation } from "@/types/user";

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export function formatPrice(price: number | null) {
  return price === null ? null : rupees.format(price);
}

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

/** "1 view", "1.2k views". */
export function countOf(count: number, one: string, many = `${one}s`) {
  return `${compact.format(count).toLowerCase()} ${count === 1 ? one : many}`;
}

export const CONDITIONS: { id: ListingCondition; label: string; hint: string }[] = [
  { id: "new", label: "New", hint: "Unused, with tags or box" },
  { id: "like_new", label: "Like new", hint: "Barely used, no marks" },
  { id: "good", label: "Good", hint: "Used, works well, light wear" },
  { id: "fair", label: "Fair", hint: "Visible wear, fully working" },
];

export function conditionLabel(id: ListingCondition) {
  return CONDITIONS.find((item) => item.id === id)?.label ?? id;
}

export const LISTING_TYPES: { id: ListingType; label: string; hint: string }[] = [
  { id: "swap", label: "Swap", hint: "Get something back for it" },
  { id: "give", label: "Give away", hint: "Free to the person you pick" },
  { id: "either", label: "Either", hint: "See offers and people asking for it free" },
];

/** How a listing is described to everyone else. */
export const TYPE_LABEL: Record<ListingType, string> = {
  swap: "Swap",
  give: "Give away",
  either: "Swap or give away",
};

/** "A film camera" inside a sentence. Only small opening words change, so brand names keep their capital. */
export const midSentence = (text: string) => text.replace(/^(A|An|Any|Some|The|My|Something|Anything)(?=\s|$)/, (word) => word.toLowerCase());

/** What the owner would take for it, in a few words. */
export function askingFor(listing: Pick<Listing, "type" | "wantInReturn">) {
  if (listing.type === "give") return "Free, owner picks";
  if (listing.wantInReturn) return `Wants ${midSentence(listing.wantInReturn)}`;
  return listing.type === "either" ? "Open to offers, or free" : "Open to offers";
}

/** On Browse, and open to responses. */
export const isLive = (listing: Listing) => listing.status === "active" && listing.type !== null;

/** Listed for sale before selling ended, and still waiting for its owner to choose again. */
export const needsNewType = (listing: Listing) =>
  listing.type === null && ["draft", "active", "paused"].includes(listing.status);

export const LISTING_STATUS_LABEL: Record<ListingStatus, string> = {
  draft: "Draft",
  active: "Live",
  paused: "Paused",
  reserved: "Reserved",
  swapped: "Swapped",
  given: "Given away",
  sold: "Sold",
  removed: "Removed",
};

/** `received` is true when the viewer owns the listing being asked for. */
export function dealStatusLabel(status: DealStatus, kind: Deal["kind"], received = false) {
  switch (status) {
    case "pending":
      if (received) return kind === "swap" ? "New offer" : "New request";
      return kind === "swap" ? "Offer sent" : "Requested";
    case "countered":
      return "Counter offer";
    case "accepted":
      return "Reserved";
    case "declined":
      return "Declined";
    case "expired":
      return "Expired";
    case "cancelled":
      return "Cancelled";
    case "completed":
      return "Completed";
  }
}

const relative = new Intl.RelativeTimeFormat("en-IN", { numeric: "auto" });

/** "3 min ago", "yesterday", "12 Dec". */
export function timeAgo(date: Date | null, now = Date.now()) {
  if (!date) return "just now";
  const seconds = Math.round((date.getTime() - now) / 1000);
  const abs = Math.abs(seconds);
  if (abs < 45) return "just now";
  if (abs < 3600) return relative.format(Math.round(seconds / 60), "minute");
  if (abs < 86400) return relative.format(Math.round(seconds / 3600), "hour");
  if (abs < 86400 * 6) return relative.format(Math.round(seconds / 86400), "day");
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

/** Compact age for lists: "now", "28 min", "5 hrs", "3 days", then a date. */
export function shortAgo(date: Date | null, now = Date.now()) {
  if (!date) return "now";
  const minutes = Math.floor((now - date.getTime()) / 60000);
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hr" : "hrs"}`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} ${days === 1 ? "day" : "days"}`;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

/** Hours and minutes left, e.g. "31 h left". */
export function timeLeft(date: Date | null, now = Date.now()) {
  // 0 means the clock hasn't been read yet (prerendering); show nothing rather than a wrong figure.
  if (!date || now <= 0) return null;
  const minutes = Math.round((date.getTime() - now) / 60000);
  if (minutes <= 0) return "Expired";
  if (minutes < 60) return `${minutes} min left`;
  return `${Math.floor(minutes / 60)} h left`;
}

/**
 * How close a listing is to the member, from the area/city/state they chose:
 * 0 same area, 1 same city, 2 same state, 3 elsewhere.
 */
export function closeness(mine: UserLocation | null, theirs: UserLocation | null) {
  if (!mine || !theirs) return 3;
  if (mine.areaId && mine.areaId === theirs.areaId) return 0;
  if (mine.cityId === theirs.cityId) return 1;
  if (mine.stateId === theirs.stateId) return 2;
  return 3;
}

export const CLOSENESS_LABEL = ["In your area", "In your city", "In your state", "Further away"];
