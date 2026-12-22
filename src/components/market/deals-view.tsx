"use client";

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
      <PageTitle title="Deals" />
      <div className="flex flex-col gap-6">
        <Segmented
          label="Show deals"
          value={tab}
          onChange={setTab}
          className="w-full sm:w-auto"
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
              body="Responses you send and receive land here. Find something you like and tell the owner why."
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
      className="flex items-center gap-4 rounded-[14px] bg-white p-3 pr-4 ring-1 ring-line transition-shadow hover:ring-lilac sm:p-4"
    >
      <span className="relative flex shrink-0">
        {photos.map((photo, index) => (
          <span key={index} className={index === 1 ? "-ml-6 mt-4 rounded-[10px] ring-3 ring-white" : ""}>
            <ListingPhoto src={photo} alt="" width={56} ratio={1} className="size-14 rounded-[10px]" />
          </span>
        ))}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="line-clamp-2 text-[15px] font-semibold text-ink">{dealHeadline(deal, uid)}</span>
        <span className="flex items-center gap-1.5 truncate text-[13px] text-muted">
          <Avatar name={other.displayName} src={other.photoUrl} size={18} className="!rounded-md" />
          {deal.lastMessage ? (
            <span className="truncate">
              {deal.lastMessage.senderId === uid ? "You: " : ""}
              {deal.lastMessage.text}
            </span>
          ) : (
            <span className="truncate">{other.displayName}</span>
          )}
          <span aria-hidden>·</span>
          <span className="shrink-0">{timeAgo(deal.updatedAt, now)}</span>
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-2">
        <StatusPill tone={STATUS_TONE[status]}>{dealStatusLabel(status, deal.kind, deal.ownerId === uid)}</StatusPill>
        {waiting && (
          <span className="flex items-center gap-1 text-xs font-semibold text-violet">
            <span className="size-2 rounded-full bg-marigold" aria-hidden />
            Your move
          </span>
        )}
      </span>
      <Icon name="chevronRight" className="hidden shrink-0 text-muted sm:block" />
    </Link>
  );
}
