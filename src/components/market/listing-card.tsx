import Link from "next/link";
import { Icon } from "@/components/icons/icon";
import { formatLocation } from "@/lib/data/locations";
import { formatPrice, LISTING_STATUS_LABEL } from "@/lib/market/format";
import type { Listing } from "@/types/market";
import { ListingPhoto } from "./listing-photo";
import { StatusPill } from "./status-pill";

type ListingCardProps = {
  listing: Listing;
  /** Shows the listing status instead of the location (own listings). */
  showStatus?: boolean;
  priority?: boolean;
};

/** Feed card: photo with the item's swap tag, then what the owner wants or the price. */
export function ListingCard({ listing, showStatus, priority }: ListingCardProps) {
  const price = formatPrice(listing.price);
  const location = formatLocation(listing.location);

  return (
    <Link href={`/listings/${listing.id}`} className="group flex flex-col rounded-[22px] focus-visible:outline-offset-4">
      <div className="relative overflow-hidden rounded-[20px]">
        <ListingPhoto
          src={listing.photos[0] ?? null}
          alt={listing.title}
          width={300}
          ratio={4 / 5}
          priority={priority}
          className="w-full transition-transform duration-700 ease-(--ease-out-soft) group-hover:scale-[1.04]"
        />
        {showStatus && listing.status !== "active" && (
          <StatusPill tone={listing.status === "reserved" ? "marigold" : "muted"} className="absolute top-3 left-3 shadow-press">
            {LISTING_STATUS_LABEL[listing.status]}
          </StatusPill>
        )}
        {price && (
          <span className="absolute right-3 bottom-3 rounded-full bg-white/95 px-3 py-1 text-sm font-semibold text-ink-violet tabular-nums shadow-press">
            {price}
          </span>
        )}
      </div>
      <span
        className="swap-tag relative -mt-5 ml-3 w-fit max-w-[calc(100%-1.5rem)] !min-h-0 py-1.5 text-[13px] font-semibold sm:text-sm"
        style={{ "--tag-bg": "var(--color-mist)", "--tag-fg": "var(--color-ink-violet)" } as React.CSSProperties}
      >
        <span className="truncate">{listing.title}</span>
      </span>
      <p className="mt-2.5 line-clamp-1 px-1 text-sm text-ink">
        {listing.type === "sell" ? "For sale" : `Wants ${listing.wantInReturn}`}
      </p>
      <p className="mt-0.5 flex items-center gap-1 px-1 text-[13px] text-muted">
        <Icon name="pin" className="size-3.5 shrink-0 text-violet" />
        <span className="truncate">{location}</span>
      </p>
    </Link>
  );
}
