export type CoinEntryType = "swap_reward" | "first_swap" | "featured" | "shop_order" | "shop_refund" | "expired" | "admin";

/** One line of a member's coin history, mirrored from `coinLedger/{id}`. */
export type CoinEntry = {
  id: string;
  amount: number;
  type: CoinEntryType;
  label: string;
  /** `pending` until the coins can be spent. */
  state: "pending" | "available" | "done";
  availableAt: Date | null;
  createdAt: Date | null;
};

export type Wallet = {
  available: number;
  pending: number;
  /** The next coins to expire. */
  expiring: { amount: number; at: Date } | null;
};

export type ScratchCard = {
  id: string;
  dealId: string;
  withName: string;
  state: "ready" | "opened";
  /** `null` until it is opened: the prize is never sent before that. */
  amount: number | null;
  bonus: number;
  expiresAt: Date | null;
  createdAt: Date | null;
};
