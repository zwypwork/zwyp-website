import { collection, doc, limit, onSnapshot, orderBy, query, where, type DocumentData } from "firebase/firestore";
import { DEFAULT_SETTINGS, type MarketSettings } from "@/lib/config/market";
import type { CoinEntry, ScratchCard, Wallet } from "@/types/coins";
import { api } from "./api";
import { firebase } from "./client";
import { toDate } from "./convert";

export const syncCoins = () => api("coins/sync");
export const rewardSwap = (dealId: string) => api<{ cards: number }>("coins/reward", { id: dealId });
export const openScratchCard = (id: string) => api<{ amount: number; bonus: number }>("coins/scratch", { id });
export const featureListing = (id: string) => api<{ until: number }>("coins/feature", { id });

export function subscribeSettings(onChange: (settings: MarketSettings) => void, onError: (error: Error) => void) {
  return onSnapshot(
    doc(firebase().db, "settings", "market"),
    (snapshot) => onChange({ ...DEFAULT_SETTINGS, ...snapshot.data() }),
    onError,
  );
}

export function subscribeWallet(uid: string, onChange: (wallet: Wallet) => void, onError: (error: Error) => void) {
  return onSnapshot(
    doc(firebase().db, "wallets", uid),
    (snapshot) => {
      const data = snapshot.data();
      const at = toDate(data?.expiring?.at);
      onChange({ available: data?.available ?? 0, pending: data?.pending ?? 0, expiring: at ? { amount: data!.expiring.amount, at } : null });
    },
    onError,
  );
}

export function subscribeLedger(uid: string, onChange: (entries: CoinEntry[]) => void, onError: (error: Error) => void) {
  return onSnapshot(
    query(collection(firebase().db, "coinLedger"), where("uid", "==", uid), orderBy("createdAt", "desc"), limit(100)),
    (snapshot) =>
      onChange(
        snapshot.docs.map((item) => {
          const data = item.data();
          return {
            id: item.id,
            amount: data.amount,
            type: data.type,
            label: data.label,
            state: data.state,
            availableAt: toDate(data.availableAt),
            createdAt: toDate(data.createdAt),
          };
        }),
      ),
    onError,
  );
}

function toCard(id: string, data: DocumentData): ScratchCard {
  return {
    id,
    dealId: data.dealId,
    withName: data.withName,
    state: data.state,
    amount: data.amount ?? null,
    bonus: data.bonus ?? 0,
    expiresAt: toDate(data.expiresAt),
    createdAt: toDate(data.createdAt),
  };
}

export function subscribeCards(uid: string, onChange: (cards: ScratchCard[]) => void, onError: (error: Error) => void) {
  return onSnapshot(
    query(collection(firebase().db, "scratchCards"), where("uid", "==", uid), orderBy("createdAt", "desc"), limit(20)),
    (snapshot) => onChange(snapshot.docs.map((item) => toCard(item.id, item.data()))),
    onError,
  );
}

export function subscribeCard(id: string, onChange: (card: ScratchCard | null) => void, onError: (error: Error) => void) {
  return onSnapshot(
    doc(firebase().db, "scratchCards", id),
    (snapshot) => onChange(snapshot.exists() ? toCard(snapshot.id, snapshot.data()) : null),
    onError,
  );
}
