import type { ListingType } from "./market";

export type BrandStatus = "pending" | "approved" | "rejected" | "suspended";

/** A shop on Zwyp, mirrored from `brands/{ownerUid}`. */
export type Brand = {
  id: string;
  name: string;
  about: string;
  logoUrl: string | null;
  city: string;
  status: BrandStatus;
  /** Why the team turned it down, for the owner. */
  statusNote: string | null;
  /** The payment partner can pay this brand, so its products can be bought. */
  canSell: boolean;
  rating: { sum: number; count: number };
  createdAt: Date | null;
};

export type ProductStatus = "active" | "paused" | "removed";
export type Fulfilment = "ship" | "pickup";

export type Product = {
  id: string;
  brandId: string;
  brandName: string;
  title: string;
  description: string;
  categoryId: string;
  photos: string[];
  /** Whole rupees. */
  price: number;
  stock: number;
  /** The most of the price that can be paid in coins. */
  coinPercent: number;
  fulfilment: Fulfilment[];
  shippingFee: number;
  pickupAddress: string | null;
  returnPolicy: string;
  status: ProductStatus;
  sold: number;
  createdAt: Date | null;
};

export type ProductDraft = Pick<
  Product,
  "title" | "description" | "categoryId" | "photos" | "price" | "stock" | "coinPercent" | "fulfilment" | "shippingFee" | "pickupAddress" | "returnPolicy"
>;

/**
 * - awaiting_payment: stock and coins are held for a few minutes
 * - placed / packed / sent / delivered: paid, and moved along by the brand
 * - cancelled: not paid for in time, or cancelled and refunded
 */
export type OrderStatus = "awaiting_payment" | "placed" | "packed" | "sent" | "delivered" | "cancelled";

export type Address = { name: string; phone: string; line1: string; line2: string; city: string; pincode: string };

export type Order = {
  id: string;
  /** Shown to people, e.g. "ZW-1042". */
  number: string;
  buyerId: string;
  buyerName: string;
  brandId: string;
  brandName: string;
  product: { id: string; title: string; photo: string | null; price: number };
  quantity: number;
  itemTotal: number;
  shippingFee: number;
  coinsUsed: number;
  /** Rupees taken off for the coins. */
  coinValue: number;
  /** Rupees paid by UPI. */
  payable: number;
  commission: number;
  fulfilment: Fulfilment;
  address: Address | null;
  pickupAddress: string | null;
  tracking: string | null;
  status: OrderStatus;
  cancelledBy: "buyer" | "brand" | "zwyp" | "timeout" | null;
  refund: "due" | "done" | null;
  reviewed: boolean;
  /** Shared in Community already. */
  posted: boolean;
  payBy: Date | null;
  createdAt: Date | null;
  updatedAt: Date | null;
};

export type BrandReview = { id: string; buyerName: string; stars: number; text: string | null; productTitle: string; createdAt: Date | null };

export type BrandChat = {
  id: string;
  brandId: string;
  brandName: string;
  shopperId: string;
  shopperName: string;
  last: { text: string; senderId: string; at: Date | null } | null;
  updatedAt: Date | null;
};

/** How many of their own items someone can put in one post. */
export const MAX_POST_ITEMS = 3;

/** A member's item in a post or comment, as it was then. */
export type AttachedItem = { id: string; title: string; photo: string | null; type: ListingType };

export type Post = {
  id: string;
  authorId: string;
  authorName: string;
  authorPhoto: string | null;
  /** What they bought, if the post is about a Shop order. */
  bought: { id: string; title: string; photo: string | null; brandName: string; usedCoins: boolean } | null;
  items: AttachedItem[];
  text: string;
  photo: string | null;
  likes: number;
  comments: number;
  createdAt: Date | null;
};

export type PostComment = { id: string; authorId: string; authorName: string; authorPhoto: string | null; text: string; item: AttachedItem | null; createdAt: Date | null };
