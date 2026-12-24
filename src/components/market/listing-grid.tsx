"use client";

import { clsx } from "clsx";
import { revealIndex, useReveal } from "@/components/motion/use-reveal";
import type { Listing } from "@/types/market";
import { useMarketStore } from "@/stores/market-store";
import { useNow } from "./hooks";
import { ListingCard, ListingCardSkeleton } from "./listing-card";

const COLUMNS = {
  feed: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5",
  shelf: "grid-cols-2 sm:grid-cols-3 xl:grid-cols-4",
} as const;

type ListingGridProps = {
  listings: Listing[];
  columns?: keyof typeof COLUMNS;
  showStatus?: boolean;
  /** Load the first photos eagerly (above the fold). */
  priorityCount?: number;
  className?: string;
  onOpen?: (listing: Listing) => void;
};

/** Responsive grid of listing cards that rise in as it scrolls into view. */
export function ListingGrid({ listings, columns = "feed", showStatus, priorityCount = 0, className, onOpen }: ListingGridProps) {
  const ref = useReveal<HTMLUListElement>();
  const trending = useMarketStore((state) => state.trending);
  const now = useNow();
  const tagFor = (item: Listing) =>
    item.featuredUntil && now > 0 && item.featuredUntil.getTime() > now
      ? "Featured"
      : trending?.items.some((popular) => popular.id === item.id)
        ? "Trending"
        : null;
  return (
    <ul ref={ref} data-reveal="" className={clsx("grid gap-3 sm:gap-5", COLUMNS[columns], className)}>
      {listings.map((item, index) => (
        <li key={item.id} style={revealIndex(index)}>
          <ListingCard listing={item} showStatus={showStatus} priority={index < priorityCount} onOpen={onOpen} tag={showStatus ? null : tagFor(item)} />
        </li>
      ))}
    </ul>
  );
}

export function ListingGridSkeleton({ count = 8, columns = "feed" }: { count?: number; columns?: keyof typeof COLUMNS }) {
  return (
    <ul aria-label="Loading listings" aria-busy className={clsx("grid gap-3 sm:gap-5", COLUMNS[columns])}>
      {Array.from({ length: count }, (_, index) => (
        <li key={index}>
          <ListingCardSkeleton />
        </li>
      ))}
    </ul>
  );
}
