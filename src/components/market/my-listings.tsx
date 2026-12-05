"use client";

import Link from "next/link";
import { useState } from "react";
import { buttonStyles } from "@/components/ui/button-styles";
import { Icon } from "@/components/icons/icon";
import type { Listing, ListingStatus } from "@/types/market";
import { ListingCard } from "./listing-card";
import { EmptyState, PageLoader } from "./page-bits";
import { Segmented } from "./segmented";

type Shelf = "live" | "deals" | "hidden" | "done";

const SHELVES: { id: Shelf; label: string; statuses: ListingStatus[] }[] = [
  { id: "live", label: "Live", statuses: ["active"] },
  { id: "deals", label: "Reserved", statuses: ["reserved"] },
  { id: "hidden", label: "Drafts & paused", statuses: ["draft", "paused"] },
  { id: "done", label: "Done", statuses: ["swapped", "sold"] },
];

/** The member's own listings, grouped by where they are in their life. */
export function MyListings({ listings }: { listings: Listing[] | null }) {
  const [shelf, setShelf] = useState<Shelf>("live");
  if (!listings) return <PageLoader label="Loading your listings" />;

  const statuses = SHELVES.find((item) => item.id === shelf)!.statuses;
  const shown = listings.filter((item) => statuses.includes(item.status));

  return (
    <div className="flex flex-col gap-6">
      <Segmented
        label="Show listings"
        value={shelf}
        onChange={setShelf}
        className="w-full overflow-x-auto scrollbar-none sm:w-auto"
        options={SHELVES.map((item) => ({
          id: item.id,
          label: `${item.label} ${listings.filter((listing) => item.statuses.includes(listing.status)).length}`,
        }))}
      />
      {shown.length === 0 ? (
        <EmptyState
          title={shelf === "live" ? "Nothing listed yet" : "Nothing here"}
          body={
            shelf === "live"
              ? "Add a photo and say what you'd swap it for. People nearby will see it in their feed."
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
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3">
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
