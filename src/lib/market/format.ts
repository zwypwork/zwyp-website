import type { Deal, DealStatus, ListingCondition, ListingStatus, ListingType } from "@/types/market";
import type { UserLocation } from "@/types/user";

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export function formatPrice(price: number | null) {
  return price === null ? null : rupees.format(price);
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
  { id: "swap", label: "Swap", hint: "Trade it for something you want" },
  { id: "sell", label: "Sell", hint: "Set a price, paid at the meet-up" },
  { id: "both", label: "Swap or sell", hint: "Open to either" },
];

export const LISTING_STATUS_LABEL: Record<ListingStatus, string> = {
  draft: "Draft",
  active: "Live",
  paused: "Paused",
  reserved: "Reserved",
  swapped: "Swapped",
  sold: "Sold",
  removed: "Removed",
};

/** `received` is true when the viewer owns the listing being asked for. */
export function dealStatusLabel(status: DealStatus, kind: Deal["kind"], received = false) {
  switch (status) {
    case "pending":
      if (received) return kind === "buy" ? "New request" : "New offer";
      return kind === "buy" ? "Requested" : "Offer sent";
    case "countered":
      return "Counter offer";
    case "accepted":
      return kind === "buy" ? "Confirmed" : "Accepted";
    case "declined":
      return kind === "buy" ? "Rejected" : "Declined";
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
