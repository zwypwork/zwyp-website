"use client";

import Link from "next/link";
import { useRef, type PointerEvent } from "react";
import { Icon } from "@/components/icons/icon";
import { formatLocation } from "@/lib/data/locations";
import { askingFor, countOf, LISTING_STATUS_LABEL, needsNewType, TYPE_LABEL } from "@/lib/market/format";
import type { Listing } from "@/types/market";
import { ListingPhoto } from "./listing-photo";
import { StatusPill } from "./status-pill";

type ListingCardProps = {
  listing: Listing;
  /** Shows the listing status instead of the location (own listings). */
  showStatus?: boolean;
  priority?: boolean;
  /** Called instead of opening the listing, e.g. to ask a visitor to sign in first. */
  onOpen?: (listing: Listing) => void;
  /** Shown on the photo, e.g. "Trending". */
  tag?: string | null;
};

const MAX_TILT = 7;

/**
 * Feed card: the photo with the item's swap tag hanging off it, then what the
 * owner would take for it. On a desktop it tilts toward the pointer with a
 * soft glare, like turning a tagged item over in your hand.
 */
export function ListingCard({ listing, showStatus, priority, onOpen, tag }: ListingCardProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const location = formatLocation(listing.location);

  const onMove = (event: PointerEvent<HTMLAnchorElement>) => {
    const card = ref.current;
    if (!card || event.pointerType !== "mouse") return;
    const box = card.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    card.style.setProperty("--ry", `${(x - 0.5) * MAX_TILT * 2}deg`);
    card.style.setProperty("--rx", `${(0.5 - y) * MAX_TILT * 2}deg`);
    card.style.setProperty("--gx", `${x * 100}%`);
    card.style.setProperty("--gy", `${y * 100}%`);
    card.dataset.active = "";
  };
  const onLeave = () => {
    const card = ref.current;
    if (!card) return;
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
    delete card.dataset.active;
  };

  return (
    <Link
      ref={ref}
      href={`/listings/${listing.id}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onClick={
        onOpen &&
        ((event) => {
          event.preventDefault();
          onOpen(listing);
        })
      }
      className="tilt group relative flex h-full flex-col rounded-[16px] bg-white p-2 pb-4 shadow-card ring-1 ring-line/60 hover:shadow-lift focus-visible:outline-offset-4"
    >
      <div className="relative overflow-hidden rounded-[12px] bg-mist">
        <ListingPhoto
          src={listing.photos[0] ?? null}
          alt={listing.title}
          width={320}
          ratio={4 / 5}
          priority={priority}
          className="w-full group-hover:scale-[1.05]"
        />
        <span className="tilt-glare" />
        {showStatus && needsNewType(listing) ? (
          <StatusPill tone="marigold" className="absolute top-2.5 left-2.5 !bg-white shadow-press">
            Choose again
          </StatusPill>
        ) : showStatus && listing.status !== "active" ? (
          <StatusPill tone={listing.status === "reserved" ? "marigold" : "muted"} className="absolute top-2.5 left-2.5 shadow-press">
            {LISTING_STATUS_LABEL[listing.status]}
          </StatusPill>
        ) : listing.type ? (
          <span className="chip absolute top-2.5 left-2.5 inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-[11px] font-bold text-ink-violet">
            <Icon name={listing.type === "give" ? "gift" : "swap"} className="size-3" />
            {/* Two labels don't fit side by side on a phone. */}
            <span className={tag ? "max-sm:sr-only" : undefined}>{TYPE_LABEL[listing.type]}</span>
          </span>
        ) : null}
        {tag && (
          <span className="absolute top-2.5 right-2.5 inline-flex h-6 items-center rounded-full bg-marigold px-2.5 text-[11px] font-bold text-ink-violet">
            {tag}
          </span>
        )}
      </div>
      <span
        className="swap-tag relative -mt-4 ml-2 w-fit max-w-[calc(100%-1rem)] !min-h-0 py-1.5 text-[13px] font-semibold shadow-press transition-transform duration-500 ease-(--ease-out-soft) group-hover:-rotate-2 sm:text-sm"
        style={{ "--tag-bg": "var(--color-haze)", "--tag-fg": "var(--color-ink-violet)" } as React.CSSProperties}
      >
        <span className="truncate">{listing.title}</span>
      </span>
      <p className="mt-2.5 line-clamp-1 px-2 text-sm text-ink">
        {listing.wantInReturn ? (
          <>
            <span className="text-muted">Wants </span>
            {listing.wantInReturn}
          </>
        ) : (
          listing.type && askingFor(listing)
        )}
      </p>
      <p className="mt-1 flex items-center gap-1 px-2 text-[13px] text-muted">
        <Icon name="pin" className="size-3.5 shrink-0 text-violet" />
        <span className="truncate">{location}</span>
        {listing.views > 0 && (
          <span className="ml-auto flex shrink-0 items-center gap-1 pl-2 tabular-nums">
            <Icon name="eye" className="size-3.5" />
            <span className="max-sm:hidden">{countOf(listing.views, "view")}</span>
            <span className="sm:hidden" aria-label={countOf(listing.views, "view")}>
              {countOf(listing.views, "view").split(" ")[0]}
            </span>
          </span>
        )}
      </p>
    </Link>
  );
}

/** Same shape as a card, shown while listings load. */
export function ListingCardSkeleton() {
  return (
    <div aria-hidden className="flex flex-col rounded-[16px] bg-white/80 p-2 pb-4 shadow-card ring-1 ring-line/60">
      <div className="skeleton aspect-[4/5] rounded-[12px]" />
      <div className="skeleton mt-3 ml-2 h-6 w-3/4 rounded-full" />
      <div className="skeleton mt-3 ml-2 h-3.5 w-1/2 rounded-full" />
      <div className="skeleton mt-2 ml-2 h-3 w-2/5 rounded-full" />
    </div>
  );
}
