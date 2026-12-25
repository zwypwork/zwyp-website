"use client";

import Link from "next/link";
import { useState } from "react";
import { buttonStyles } from "@/components/ui/button-styles";
import { Icon } from "@/components/icons/icon";
import { isLive, needsNewType } from "@/lib/market/format";
import type { Listing } from "@/types/market";
import { ListingCard } from "./listing-card";
import { NewTypeNotice } from "./new-type-notice";
import { EmptyState, PageLoader } from "./page-bits";
import { Segmented } from "./segmented";

type Shelf = "live" | "deals" | "hidden" | "done";

const SHELVES: { id: Shelf; label: string; has: (item: Listing) => boolean }[] = [
  { id: "live", label: "Live", has: isLive },
  { id: "deals", label: "Reserved", has: (item) => item.status === "reserved" },
  { id: "hidden", label: "Drafts & paused", has: (item) => item.status === "draft" || item.status === "paused" || needsNewType(item) },
  { id: "done", label: "Done", has: (item) => ["swapped", "given", "sold"].includes(item.status) },
];

/** The member's own listings, grouped by where they are in their life. */
export function MyListings({ listings }: { listings: Listing[] | null }) {
  const [shelf, setShelf] = useState<Shelf>("live");
  if (!listings) return <PageLoader label="Loading your listings" />;

  const shown = listings.filter(SHELVES.find((item) => item.id === shelf)!.has);

  return (
    <div className="flex flex-col gap-6">
      <NewTypeNotice listings={listings} />
      <Segmented
        label="Show listings"
        value={shelf}
        onChange={setShelf}
        className="w-full overflow-x-auto scrollbar-none sm:w-auto sm:self-start"
        options={SHELVES.map((item) => ({
          id: item.id,
          label: `${item.label} ${listings.filter(item.has).length}`,
        }))}
      />
      {shown.length === 0 ? (
        <EmptyState
          title={shelf === "live" ? "Nothing listed yet" : "Nothing here"}
          body={
            shelf === "live"
              ? "Add a photo, then choose to swap it or give it away. People nearby will see it in their feed."
              : "Listings move here as their status changes."
          }
          action={
            shelf === "live" ? (
              <Link href="/listings/new" className={buttonStyles("primary", "sm")}>
                <Icon name="plus" className="size-[18px]" />
                List an item
              </Link>
            ) : undefined
          }
        />
      ) : (
        <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-4">
          {shown.map((listing) => (
            <li key={listing.id}>
              <ListingCard listing={listing} showStatus />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
