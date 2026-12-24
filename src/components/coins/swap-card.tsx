"use client";

import Link from "next/link";
import { Icon } from "@/components/icons/icon";
import { useLive } from "@/components/market/hooks";
import { subscribeCards } from "@/lib/firebase/coins";
import { useProfile } from "@/stores/session-store";
import type { ScratchCard } from "@/types/coins";

export const cardReady = (card: ScratchCard, now: number) => card.state === "ready" && (card.expiresAt?.getTime() ?? 0) > now;

export const useScratchCards = () => useLive<ScratchCard[]>(useProfile()?.uid ?? null, subscribeCards, []);

/** A row that opens a scratch card. */
export function CardLink({ card }: { card: ScratchCard }) {
  return (
    <Link
      href={`/coins/cards/${card.id}`}
      className="flex items-center gap-4 rounded-(--radius-panel) bg-marigold/15 p-4 ring-1 ring-marigold/40 transition-colors hover:bg-marigold/25 sm:p-5"
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-marigold text-ink-violet">
        <Icon name="gift" className="size-6" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-semibold text-ink">You have a scratch card</span>
        <span className="text-sm text-[#7a4f00]">For your swap with {card.withName}</span>
      </span>
      <span className="text-sm font-semibold text-ink-violet">Scratch now</span>
    </Link>
  );
}

/** The scratch card for one swap, on its deal page. */
export function SwapCard({ cardId, now }: { cardId: string; now: number }) {
  const card = useScratchCards()?.find((item) => item.id === cardId);
  return card && cardReady(card, now) ? <CardLink card={card} /> : null;
}
