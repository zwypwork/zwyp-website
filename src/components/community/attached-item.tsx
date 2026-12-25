"use client";

import Link from "next/link";
import { Icon } from "@/components/icons/icon";
import { useListing } from "@/components/market/hooks";
import { ListingPhoto } from "@/components/market/listing-photo";
import { askingFor, isLive, LISTING_STATUS_LABEL, TYPE_LABEL } from "@/lib/market/format";
import { useFeed, useMyListings } from "@/stores/market-store";
import { useSessionStatus } from "@/stores/session-store";
import type { AttachedItem } from "@/types/shop";

/** An item someone put in a post or comment. Opens it, and says so if it has gone since. */
export function AttachedItemLink({ item }: { item: AttachedItem }) {
  const feed = useFeed();
  const mine = useMyListings();
  const visitor = useSessionStatus() === "signedOut";
  const loaded = visitor || Boolean(feed && mine);
  const known = feed?.find(({ id }) => id === item.id) ?? mine?.find(({ id }) => id === item.id);
  // Items on Browse are already here; only the rest are looked up.
  const found = useListing(loaded && !known ? item.id : null);
  const listing = known ?? (loaded ? found : undefined);

  if (listing === null || listing?.status === "removed" || listing?.status === "paused" || listing?.status === "draft") {
    return (
      <p className="flex items-center gap-3 rounded-xl bg-mist/40 p-3 text-[15px] text-muted">
        <Icon name="tag" />
        This item isn&apos;t available any more.
      </p>
    );
  }
  const live = !listing || isLive(listing);
  return (
    <Link href={`/listings/${item.id}`} className="group flex items-center gap-3 rounded-xl bg-mist/60 p-2.5 text-[15px] hover:bg-mist">
      <ListingPhoto src={listing?.photos[0] ?? item.photo} alt="" width={56} ratio={1} className="size-14 shrink-0 rounded-lg" />
      <span className="flex min-w-0 flex-1 flex-col leading-snug">
        <span className="truncate font-semibold text-ink group-hover:text-violet">{listing?.title ?? item.title}</span>
        <span className="truncate text-sm text-muted">
          {!live ? LISTING_STATUS_LABEL[listing!.status] : listing ? askingFor(listing) : TYPE_LABEL[item.type]}
        </span>
      </span>
      <span className="shrink-0 pr-2 text-sm font-semibold text-violet">See item</span>
    </Link>
  );
}
