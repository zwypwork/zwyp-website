"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { buttonStyles } from "@/components/ui/button-styles";
import { fetchListings } from "@/lib/firebase/listings";
import { isLive } from "@/lib/market/format";
import { useBlocked, useSaves } from "@/stores/market-store";
import type { Listing } from "@/types/market";
import { ListingGrid, ListingGridSkeleton } from "./listing-grid";
import { BackLink, EmptyState, PageTitle } from "./page-bits";

/** Items the member saved that they can still respond to. */
export function SavedView() {
  const saves = useSaves();
  const blocked = useBlocked();
  const [found, setFound] = useState<Map<string, Listing> | null>(null);
  const ids = useMemo(() => (saves ? [...saves].sort().join(",") : null), [saves]);

  useEffect(() => {
    if (ids === null) return;
    let active = true;
    fetchListings(ids ? ids.split(",") : []).then((items) => active && setFound(new Map(items.map((item) => [item.id, item]))));
    return () => {
      active = false;
    };
  }, [ids]);

  const items = found && saves ? [...found.values()].filter((item) => saves.has(item.id) && isLive(item) && !blocked.has(item.ownerId)) : null;
  const gone = items && saves ? saves.size - items.length : 0;

  return (
    <>
      <PageTitle title="Saved items" tone="violet" back={{ href: "/feed", label: "Browse" }} />
      {!items ? (
        <ListingGridSkeleton count={5} />
      ) : items.length === 0 ? (
        <EmptyState
          title={gone > 0 ? "Your saved items aren't available right now" : "Nothing saved yet"}
          body={gone > 0 ? "They are reserved or gone. Any that come back show up here again." : "Press Save on an item to find it here later."}
          action={
            <Link href="/feed" className={buttonStyles("primary", "sm")}>
              Browse items
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col gap-6">
          <ListingGrid listings={items} priorityCount={5} />
          {gone > 0 && (
            <p className="text-[15px] text-muted">
              {gone === 1 ? "1 saved item is" : `${gone} saved items are`} reserved or gone, so {gone === 1 ? "it isn't" : "they aren't"} shown.
            </p>
          )}
        </div>
      )}
    </>
  );
}
