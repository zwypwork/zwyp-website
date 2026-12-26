"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icons/icon";
import { Avatar } from "@/components/ui/avatar";
import { buttonStyles } from "@/components/ui/button-styles";
import { effectiveStatus, otherParty } from "@/lib/firebase/deals";
import { needsMe } from "@/lib/market/deal-actions";
import { dealStatusLabel, formatPrice, timeAgo } from "@/lib/market/format";
import { useDeals } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import type { Deal, DealStatus } from "@/types/market";
import { useNow } from "./hooks";
import { ListingPhoto } from "./listing-photo";
import { EmptyState, PageLoader, PageTitle } from "./page-bits";
import { Segmented } from "./segmented";
import { StatusPill, type PillTone } from "./status-pill";

type Tab = "needs" | "open" | "past";

const PAST: DealStatus[] = ["declined", "expired", "cancelled", "completed"];

export const STATUS_TONE: Record<DealStatus, PillTone> = {
  pending: "marigold",
  countered: "marigold",
  accepted: "violet",
  completed: "success",
  declined: "muted",
  expired: "muted",
  cancelled: "muted",
};

/** One line describing the deal from the member's side. */
export function dealHeadline(deal: Deal, uid: string) {
  const other = otherParty(deal, uid).displayName;
  const iAsked = deal.requesterId === uid;
  if (deal.kind === "give") {
    return iAsked ? `You asked ${other} for ${deal.listing.title}` : `${other} would like your ${deal.listing.title}`;
  }
  if (deal.kind === "buy") {
    return iAsked
      ? `You asked to buy ${deal.listing.title}`
      : `${other} wants to buy your ${deal.listing.title} for ${formatPrice(deal.price)}`;
  }
  return iAsked
    ? `Your ${deal.offered?.title} for ${other}'s ${deal.listing.title}`
    : `${other} offers ${deal.offered?.title} for your ${deal.listing.title}`;
}

/** Inbox of swaps and give-aways, sent and received. */
export function DealsView() {
  const deals = useDeals();
  const profile = useProfile();
  const [tab, setTab] = useState<Tab>("needs");
  const now = useNow();

  if (!deals || !profile) return <PageLoader label="Loading deals" />;

  const groups: Record<Tab, Deal[]> = {
    needs: deals.filter((deal) => needsMe(deal, profile.uid, now)),
    open: deals.filter((deal) => !PAST.includes(effectiveStatus(deal, now))),
    past: deals.filter((deal) => PAST.includes(effectiveStatus(deal, now))),
  };
  const shown = groups[tab];

  return (
    <>
      <PageTitle title="Deals" tone="violet" note={groups.needs.length > 0 ? `${groups.needs.length} waiting for your answer` : "Offers you've sent and received"} />
      <div className="flex flex-col gap-6">
        <Segmented
          label="Show deals"
          value={tab}
          onChange={setTab}
          className="w-full sm:w-auto sm:self-start"
          options={[
            { id: "needs", label: `Needs you ${groups.needs.length}` },
            { id: "open", label: `Open ${groups.open.length}` },
            { id: "past", label: "Past" },
          ]}
        />
        {shown.length === 0 ? (
          deals.length === 0 ? (
            <EmptyState
              title="No deals yet"
              body="Offers and requests you send and receive land here. Find something you like to start one."
              action={
                <Link href="/feed" className={buttonStyles("primary", "sm")}>
                  Browse listings
                </Link>
              }
            />
          ) : (
            <EmptyState
              title={tab === "needs" ? "You're all caught up" : "Nothing here"}
              body={tab === "needs" ? "Nothing is waiting on you right now." : "Deals move here as they progress."}
            />
          )
        ) : (
          <ul className="flex flex-col gap-3">
            {shown.map((deal) => (
              <li key={deal.id}>
                <DealRow deal={deal} uid={profile.uid} now={now} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

export function DealRow({ deal, uid, now }: { deal: Deal; uid: string; now: number }) {
  const status = effectiveStatus(deal, now);
  const other = otherParty(deal, uid);
  const photos = deal.kind === "swap" ? [deal.listing.photo, deal.offered?.photo ?? null] : [deal.listing.photo];
  const waiting = needsMe(deal, uid, now);

  return (
    <Link
      href={`/deals/${deal.id}`}
      className={clsx("row-card group items-start sm:items-center", waiting && "bg-[#fff6e2] [--edge:var(--color-marigold)]")}
    >
      <span className="flex shrink-0 items-start">
        {photos.map((photo, index) => (
          <span
            key={index}
            className={clsx("rounded-xl bg-white p-[3px] transition-transform duration-300 ease-(--ease-settle)", index === 0 ? "z-[1] group-hover:translate-x-1.5" : "-ml-7 mt-4 group-hover:-translate-x-1.5")}
          >
            <ListingPhoto src={photo} alt="" width={56} ratio={1} className="size-14 rounded-[9px]" />
          </span>
        ))}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-5">
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="line-clamp-2 leading-snug font-bold text-ink">{dealHeadline(deal, uid)}</span>
          <span className="flex items-center gap-1.5 text-sm text-muted">
            <Avatar name={other.displayName} src={other.photoUrl} size={20} />
            <span className="truncate">
              {deal.lastMessage ? `${deal.lastMessage.senderId === uid ? "You: " : ""}${deal.lastMessage.text}` : other.displayName}
            </span>
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end sm:gap-1.5">
          <StatusPill tone={waiting ? "marigold" : STATUS_TONE[status]}>{waiting ? "Your move" : dealStatusLabel(status, deal.kind, deal.ownerId === uid)}</StatusPill>
          <span className="text-[13px] text-muted">{timeAgo(deal.updatedAt, now)}</span>
        </span>
      </span>
      <Icon name="chevronRight" className="hidden shrink-0 text-muted sm:block" />
    </Link>
  );
}
