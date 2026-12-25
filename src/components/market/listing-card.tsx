"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useState, ViewTransition, type MouseEvent } from "react";
import { Icon } from "@/components/icons/icon";
import { formatLocation } from "@/lib/data/locations";
import { askingFor, countOf, LISTING_STATUS_LABEL, midSentence, needsNewType } from "@/lib/market/format";
import type { Listing } from "@/types/market";
import { ListingPhoto } from "./listing-photo";

type ListingCardProps = {
  listing: Listing;
  /** Shows the listing status instead of what it's up for (own listings). */
  showStatus?: boolean;
  priority?: boolean;
  /** Called instead of opening the listing, e.g. to ask a visitor to sign in first. */
  onOpen?: (listing: Listing) => void;
  /** Shown beside what it's up for, e.g. "Trending". */
  tag?: string | null;
};

const BAND = {
  swap: { look: "band-swap", label: "Swap", icon: "swap" },
  give: { look: "band-give", label: "Free", icon: "gift" },
  either: { look: "band-either", label: "Swap or free", icon: "swap" },
} as const;

/**
 * One item, hanging from the rope as a tag. The front is what you'd get; turn
 * it over and the back says what its owner would like for it.
 */
export function ListingCard({ listing, showStatus, priority, onOpen, tag }: ListingCardProps) {
  // Nothing until it's first turned, so a full page of cards stays light.
  const [side, setSide] = useState<"front" | "back" | null>(null);
  const turned = side === "back";
  const href = `/listings/${listing.id}`;
  const band = BAND[listing.type ?? "swap"];
  const status = showStatus && (needsNewType(listing) ? "Choose again" : listing.status !== "active" ? LISTING_STATUS_LABEL[listing.status] : null);
  const open =
    onOpen &&
    ((event: MouseEvent) => {
      event.preventDefault();
      onOpen(listing);
    });

  return (
    <article className="hang" data-side={side ?? undefined}>
      <svg aria-hidden viewBox="0 0 100 24" preserveAspectRatio="none" className="hang-rope">
        <path d="M0 2Q50 24 100 2" fill="none" stroke="var(--color-lilac)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="hang-swing">
        <svg aria-hidden viewBox="0 0 14 38" className="hang-cord !-top-[25px]">
          <path d="M7 1C2 12 3 26 7 36 11 26 12 12 7 1Z" fill="none" stroke="var(--color-ink-violet)" strokeWidth="1.6" />
        </svg>
        <span aria-hidden className="hang-eyelet" />
        <div className="hang-body">
          <div className="hang-face" inert={turned}>
            <Link href={href} onClick={open} className="flex flex-1 flex-col">
              <ViewTransition name={`item-${listing.id}`} share="morph" default="none">
                <ListingPhoto src={listing.photos[0] ?? null} alt="" width={320} ratio={1 / 1.12} priority={priority} className="w-full" />
              </ViewTransition>
              <span className={clsx("flex h-8 items-center gap-1.5 pr-12 pl-3 text-[13px] font-bold", status ? "bg-marigold text-ink-violet" : band.look)}>
                <Icon name={status ? "clock" : band.icon} className="size-4" strokeWidth={2.2} />
                <span className="truncate">{status || band.label}</span>
              </span>
              <span className="flex flex-1 flex-col gap-0.5 px-3 pt-2.5 pb-3">
                <span className="line-clamp-2 leading-snug font-bold text-ink">{listing.title}</span>
                <span className="line-clamp-1 text-sm text-ink/80">{listing.wantInReturn ? `for ${midSentence(listing.wantInReturn)}` : listing.type && askingFor(listing)}</span>
                <span className="mt-auto truncate pt-1 text-[13px] text-muted">{formatLocation(listing.location)}</span>
              </span>
            </Link>
          </div>

          {side && (
            <div className={clsx("hang-face hang-back", band.look)} inert={!turned}>
              <Link href={href} onClick={open} className="flex flex-1 flex-col px-3.5 pt-11 pb-3.5 sm:px-5 sm:pt-12">
                <span className="text-sm opacity-85">{listing.type === "give" ? "It's yours" : "They'd like"}</span>
                <span className="mt-1 line-clamp-5 font-display text-[1.25rem] leading-[1.12] break-words sm:text-[1.55rem]">
                  {listing.type === "give" ? "for free, if they pick you" : (listing.wantInReturn ?? "to see what you'd offer")}
                </span>
                {listing.description && <span className="mt-3 line-clamp-3 text-sm leading-snug opacity-90 max-sm:hidden">{listing.description}</span>}
                <span className="mt-auto flex flex-col gap-0.5 pt-3 pr-10 text-[13px] opacity-90">
                  <span className="line-clamp-2">{formatLocation(listing.location)}</span>
                  {listing.views > 0 && <span className="tabular-nums">{countOf(listing.views, "view")}</span>}
                </span>
              </Link>
            </div>
          )}
        </div>

        {tag && !turned && (
          <span className="pointer-events-none absolute top-8 left-0 z-[2] rounded-r-md bg-marigold py-1 pr-2.5 pl-2 text-[12px] font-bold text-ink-violet sm:top-10">
            {tag}
          </span>
        )}
        <button
          type="button"
          onClick={() => setSide(turned ? "front" : "back")}
          aria-pressed={turned}
          aria-label={turned ? `Show ${listing.title}` : `Turn over to see what the owner of ${listing.title} would like`}
          title={turned ? "Turn back" : "What would they like?"}
          className={clsx(
            "group/turn absolute right-1 z-[3] grid size-12 place-items-center transition-[top,bottom]",
            turned ? "bottom-1" : "top-[calc(var(--photo)-24px)]",
          )}
          style={turned ? undefined : ({ "--photo": "calc(100cqw * 1.12 + 16px)" } as React.CSSProperties)}
        >
          <span className="grid size-10 place-items-center rounded-full bg-white text-ink-violet shadow-lift transition-transform duration-300 group-hover/turn:rotate-180 group-active/turn:scale-90">
            <Icon name="turn" className="size-5" strokeWidth={2.1} />
          </span>
        </button>
      </div>
    </article>
  );
}

/** Same shape as a tag, shown while listings load. */
export function ListingCardSkeleton() {
  return (
    <div aria-hidden className="hang">
      <svg viewBox="0 0 100 24" preserveAspectRatio="none" className="hang-rope">
        <path d="M0 2Q50 24 100 2" fill="none" stroke="var(--color-lilac)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="hang-swing">
        <span className="hang-eyelet" />
        <div className="hang-face">
          <div className="skeleton aspect-[1/1.12]" />
          <div className="h-8 bg-lilac/60" />
          <div className="flex flex-col gap-2 px-3 pt-3 pb-4">
            <div className="skeleton h-4 w-3/4 rounded" />
            <div className="skeleton h-3.5 w-1/2 rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}
