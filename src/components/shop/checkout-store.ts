import { create } from "zustand";

/** What was chosen on the product page, for the checkout page. */
type Choice = { productId: string | null; quantity: number; coins: number };

export const useCheckout = create<Choice>()(() => ({ productId: null, quantity: 1, coins: 0 }));
