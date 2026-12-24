import "server-only";
import { randomInt } from "node:crypto";
import { Timestamp, type DocumentReference, type Transaction } from "firebase-admin/firestore";
import { COINS_START } from "@/lib/config/market";
import type { CoinEntryType } from "@/types/coins";
import { adminDb } from "./firebase-admin";
import { DAY, HOUR, indianDay, inFuture, marketSettings, Refused } from "./market";
import { alertOnce } from "./push";

/**
 * Zwyp Coins. Only this file changes balances. Every change is an entry in
 * `coinLedger`; coins that came in also carry how many are left (`remaining`),
 * so the oldest are spent first and each lot expires on its own date.
 * `wallets/{uid}` is the total of a member's open lots, for showing.
 */
const ledger = () => adminDb().collection("coinLedger");
const walletRef = (uid: string) => adminDb().doc(`wallets/${uid}`);

type Lot = { ref: DocumentReference; state: "pending" | "available"; remaining: number; availableAt: number; expiresAt: number; touched: boolean };
type Entry = { type: CoinEntryType; label: string; refId: string | null };

/** A member's coins inside one transaction. Read with `open`, change, then `save`. */
export class Coins {
  private readonly writes: ((transaction: Transaction) => void)[] = [];

  private constructor(
    private readonly transaction: Transaction,
    readonly uid: string,
    private readonly lots: Lot[],
    readonly firstRewardDone: boolean,
  ) {}

  /** Firestore needs every read before the first write, so call this first. */
  static async open(transaction: Transaction, uid: string) {
    const wallet = await transaction.get(walletRef(uid));
    const open = await transaction.get(ledger().where("uid", "==", uid).where("open", "==", true));
    const coins = new Coins(
      transaction,
      uid,
      open.docs.map((doc) => ({
        ref: doc.ref,
        state: doc.get("state"),
        remaining: doc.get("remaining"),
        availableAt: doc.get("availableAt").toMillis(),
        expiresAt: doc.get("expiresAt").toMillis(),
        touched: false,
      })),
      wallet.get("firstRewardDone") === true,
    );
    coins.settle();
    return coins;
  }

  /** Frees coins whose wait is over and expires the old ones. */
  private settle() {
    const now = Date.now();
    for (const lot of this.lots) {
      if (lot.state === "pending" && lot.availableAt <= now) {
        lot.state = "available";
        lot.touched = true;
      }
      if (lot.state === "available" && lot.expiresAt <= now && lot.remaining > 0) {
        this.write(null, -lot.remaining, { type: "expired", label: "Coins expired", refId: lot.ref.id });
        lot.remaining = 0;
        lot.touched = true;
      }
    }
  }

  get available() {
    return this.lots.reduce((sum, lot) => sum + (lot.state === "available" ? lot.remaining : 0), 0);
  }
  get pending() {
    return this.lots.reduce((sum, lot) => sum + (lot.state === "pending" ? lot.remaining : 0), 0);
  }

  private write(id: string | null, amount: number, entry: Entry, lot?: Pick<Lot, "state" | "availableAt" | "expiresAt">) {
    const ref = id ? ledger().doc(id) : ledger().doc();
    if (lot) this.lots.push({ ref, ...lot, remaining: amount, touched: false });
    const data = {
      uid: this.uid,
      amount,
      ...entry,
      createdAt: Timestamp.now(),
      open: Boolean(lot),
      state: lot?.state ?? "done",
      remaining: lot ? amount : 0,
      availableAt: lot ? Timestamp.fromMillis(lot.availableAt) : null,
      expiresAt: lot ? Timestamp.fromMillis(lot.expiresAt) : null,
    };
    // `create` fails if the same id was already used, so nothing is paid twice.
    this.writes.push((transaction) => transaction.create(ref, data));
  }

  add(id: string, amount: number, entry: Entry, days: number, waitHours = 0) {
    if (amount <= 0) return;
    const availableAt = Date.now() + waitHours * HOUR;
    this.write(id, amount, entry, { state: waitHours > 0 ? "pending" : "available", availableAt, expiresAt: availableAt + days * DAY });
  }

  /** Takes coins, the ones that expire soonest first. */
  spend(id: string, amount: number, entry: Entry) {
    if (amount <= 0) return;
    if (amount > this.available) throw new Refused("You don't have enough coins for that.");
    let left = amount;
    for (const lot of this.lots.filter((item) => item.state === "available").sort((a, b) => a.expiresAt - b.expiresAt)) {
      const take = Math.min(left, lot.remaining);
      if (take === 0) continue;
      lot.remaining -= take;
      lot.touched = true;
      left -= take;
    }
    this.write(id, -amount, entry);
  }

  save(firstRewardDone = this.firstRewardDone) {
    for (const lot of this.lots) {
      if (lot.touched) this.transaction.update(lot.ref, { state: lot.remaining > 0 ? lot.state : "done", remaining: lot.remaining, open: lot.remaining > 0 });
    }
    this.writes.forEach((write) => write(this.transaction));
    const next = this.lots.filter((lot) => lot.state === "available" && lot.remaining > 0).sort((a, b) => a.expiresAt - b.expiresAt)[0];
    this.transaction.set(walletRef(this.uid), {
      available: this.available,
      pending: this.pending,
      firstRewardDone,
      expiring: next ? { amount: next.remaining, at: Timestamp.fromMillis(next.expiresAt) } : null,
      updatedAt: Timestamp.now(),
    });
  }
}

/** The balance as it is now, after waits and expiry. */
export async function settleCoins(uid: string) {
  await adminDb().runTransaction(async (transaction) => (await Coins.open(transaction, uid)).save());
}

/**
 * Gives both people in a completed swap a scratch card, once. The prize is
 * picked here and kept where clients can't read it until the card is opened.
 */
export async function rewardSwap(dealId: string) {
  const db = adminDb();
  const settings = await marketSettings();
  const today = indianDay();
  const issued = await db.runTransaction(async (transaction) => {
    const rewardRef = db.doc(`swapRewards/${dealId}`);
    const [deal, reward] = await transaction.getAll(db.doc(`deals/${dealId}`), rewardRef);
    const data = deal.data();
    if (!data || reward.exists || data.kind !== "swap" || data.status !== "completed") return [];
    if (((data.firstDoneAt as Timestamp | null)?.toMillis() ?? 0) < COINS_START) return [];

    const people = data.participants as string[];
    const pairRef = db.doc(`rewardPairs/${[...people].sort().join("_")}`);
    const dayRefs = people.map((uid) => db.doc(`rewardDays/${uid}_${today}`));
    const [pair, ...days] = await transaction.getAll(pairRef, ...dayRefs);
    const lastPair = (pair.get("at") as Timestamp | undefined)?.toMillis() ?? 0;
    const now = Timestamp.now();
    if (now.toMillis() - lastPair < settings.samePairDays * DAY) {
      transaction.create(rewardRef, { at: now, cards: [], skipped: "same_pair" });
      return [];
    }

    const cards = people.flatMap((uid, index) => {
      const count = days[index].get("count") ?? 0;
      if (count >= settings.rewardsPerDay) return [];
      const other = people.find((item) => item !== uid)!;
      const card = { id: `${dealId}_${uid}`, uid, other, withName: data.people[other]?.displayName ?? "a member" };
      transaction.set(dayRefs[index], { count: count + 1, at: now });
      transaction.create(db.doc(`scratchCards/${card.id}`), {
        uid,
        dealId,
        withName: card.withName,
        state: "ready",
        amount: null,
        bonus: 0,
        createdAt: now,
        expiresAt: inFuture(settings.cardDays * DAY),
      });
      transaction.create(db.doc(`cardPrizes/${card.id}`), {
        amount: randomInt(settings.scratchMin, Math.max(settings.scratchMin, settings.scratchMax) + 1),
      });
      return [card];
    });
    transaction.create(rewardRef, { at: now, cards: cards.map((card) => card.id), skipped: cards.length ? null : "daily_limit" });
    if (cards.length) transaction.set(pairRef, { at: now });
    return cards;
  });

  await Promise.all(
    issued.map((card) =>
      alertOnce(card.uid, `card_${dealId}`, card.other, {
        type: "scratch_card",
        title: "You have a scratch card",
        body: `For your swap with ${card.withName}. Open it within ${settings.cardDays} days.`,
        link: `/coins/cards/${card.id}`,
      }),
    ),
  );
  return issued.length;
}

/** Called by either person once a swap completes. */
export async function rewardMySwap(uid: string, dealId: string) {
  const deal = (await adminDb().doc(`deals/${dealId}`).get()).data();
  if (!deal?.participants?.includes(uid)) throw new Refused("That swap isn't yours.", 403);
  return { cards: await rewardSwap(dealId) };
}

/** Picks up anything a closed tab missed, then brings the balance up to date. */
export async function syncCoins(uid: string) {
  const recent = Math.max(COINS_START, Date.now() - 14 * DAY);
  const deals = await adminDb()
    .collection("deals")
    .where("participants", "array-contains", uid)
    .where("status", "==", "completed")
    .select("kind", "firstDoneAt")
    .get();
  const swaps = deals.docs.filter((doc) => doc.get("kind") === "swap" && (doc.get("firstDoneAt")?.toMillis() ?? 0) >= recent);
  for (const swap of swaps) await rewardSwap(swap.id);
  await settleCoins(uid);
  return { ok: true };
}

/** Opens a scratch card. The coins wait a day or so before they can be spent. */
export async function scratchCard(uid: string, cardId: string) {
  const db = adminDb();
  const settings = await marketSettings();
  const cardRef = db.doc(`scratchCards/${cardId}`);
  return db.runTransaction(async (transaction) => {
    const [card, prize] = await transaction.getAll(cardRef, db.doc(`cardPrizes/${cardId}`));
    if (!card.exists || card.get("uid") !== uid || !prize.exists) throw new Refused("This scratch card isn't yours.", 404);
    if (card.get("state") === "opened") return { amount: card.get("amount") as number, bonus: card.get("bonus") as number };
    if (card.get("expiresAt").toMillis() <= Date.now()) throw new Refused("This scratch card has expired.");

    const coins = await Coins.open(transaction, uid);
    const amount = prize.get("amount") as number;
    const bonus = coins.firstRewardDone ? 0 : settings.firstSwapBonus;
    const refId = card.get("dealId") as string;
    coins.add(`swap_${cardId}`, amount, { type: "swap_reward", label: `Swap with ${card.get("withName")}`, refId }, settings.coinDays, settings.pendingHours);
    coins.add(`first_${uid}`, bonus, { type: "first_swap", label: "First swap bonus", refId }, settings.coinDays, settings.pendingHours);
    coins.save(true);
    transaction.update(cardRef, { state: "opened", amount, bonus, openedAt: Timestamp.now() });
    return { amount, bonus };
  });
}

/** Spends coins to show an item first on Browse for a few days. */
export async function featureListing(uid: string, listingId: string) {
  const db = adminDb();
  const settings = await marketSettings();
  const ref = db.doc(`listings/${listingId}`);
  return db.runTransaction(async (transaction) => {
    const listing = (await transaction.get(ref)).data();
    if (!listing || listing.ownerId !== uid) throw new Refused("That item isn't yours.", 403);
    if (listing.status !== "active" || listing.type === "sell") throw new Refused("Only live items can be featured.");
    const coins = await Coins.open(transaction, uid);
    const from = Math.max(Date.now(), (listing.featuredUntil as Timestamp | null | undefined)?.toMillis() ?? 0);
    const until = Timestamp.fromMillis(from + settings.featureDays * DAY);
    coins.spend(`feature_${listingId}_${until.toMillis()}`, settings.featurePrice, {
      type: "featured",
      label: `Featured ${listing.title}`,
      refId: listingId,
    });
    coins.save();
    transaction.update(ref, { featuredUntil: until });
    return { until: until.toMillis() };
  });
}

/** Daily: swaps nobody came back to after finishing. */
export async function rewardMissedSwaps() {
  const since = Timestamp.fromMillis(Math.max(COINS_START, Date.now() - 2 * DAY));
  const deals = await adminDb().collection("deals").where("firstDoneAt", ">=", since).limit(1000).get();
  let cards = 0;
  for (const deal of deals.docs) if (deal.get("status") === "completed" && deal.get("kind") === "swap") cards += await rewardSwap(deal.id);
  return cards;
}
