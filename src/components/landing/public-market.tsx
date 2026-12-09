"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonStyles } from "@/components/ui/button-styles";
import { FeedView } from "@/components/market/feed-view";
import { Dialog } from "@/components/market/dialog";
import { ListingPhoto } from "@/components/market/listing-photo";
import { subscribeActiveListings } from "@/lib/firebase/listings";
import { formatLocation } from "@/lib/data/locations";
import { formatPrice } from "@/lib/market/format";
import { rememberReturnTo } from "@/lib/navigation/return-to";
import { useMarketStore } from "@/stores/market-store";
import { useSessionStatus } from "@/stores/session-store";
import type { Listing } from "@/types/market";

/**
 * Everything live on Zwyp, open to anyone. Visitors can search and filter
 * freely; opening an item asks them to sign in, then takes them straight to
 * it. Members go to the item directly.
 */
export function PublicMarket() {
  const status = useSessionStatus();
  const member = status === "onboarding" || status === "ready";
  const [asking, setAsking] = useState<Listing | null>(null);

  useEffect(() => {
    const { set } = useMarketStore.getState();
    return subscribeActiveListings(
      (feed) => set({ feed, feedFailed: false }),
      (error) => {
        console.error("Public feed subscription failed", error);
        set({ feedFailed: true });
      },
    );
  }, []);

  return (
    <>
      <FeedView
        guest={!member}
        onOpen={member ? undefined : setAsking}
        heading={
          <div className="flex flex-col gap-2">
            <h2 className="font-display text-[2rem] leading-[1.05] text-ink-violet sm:text-[2.6rem]">Up for grabs right now</h2>
            <p className="text-[15px] text-muted">Real items, listed by people on Zwyp. Search, filter, and open anything that catches your eye.</p>
          </div>
        }
      />
      <SignInPrompt listing={asking} onClose={() => setAsking(null)} />
    </>
  );
}

function SignInPrompt({ listing, onClose }: { listing: Listing | null; onClose: () => void }) {
  // Keep the last item on screen while the dialog closes.
  const [shown, setShown] = useState<Listing | null>(null);
  if (listing && listing !== shown) setShown(listing);
  const item = listing ?? shown;

  const remember = () => item && rememberReturnTo(`/listings/${item.id}`);
  const price = item ? formatPrice(item.price) : null;

  return (
    <Dialog open={listing !== null} onClose={onClose} title="Sign in to see this item">
      {item && (
        <div className="flex items-center gap-4 rounded-2xl bg-white p-3 ring-1 ring-line">
          <ListingPhoto src={item.photos[0] ?? null} alt="" width={72} ratio={1} className="size-[72px] shrink-0 rounded-xl" />
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="truncate font-semibold text-ink">{item.title}</p>
            <p className="truncate text-sm text-muted">
              {item.type === "sell" ? price : `Wants ${item.wantInReturn}`}
              {item.type === "both" && price ? `, or ${price}` : ""}
            </p>
            <p className="truncate text-[13px] text-muted">{formatLocation(item.location)}</p>
          </div>
        </div>
      )}
      <p className="text-[15px] leading-relaxed text-ink/85">
        Sign in to see the full details, offer a swap or buy it. You&apos;ll come straight back to this item.
      </p>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href="/sign-up" onClick={remember} className={buttonStyles("secondary", "md")}>
          Create an account
        </Link>
        <Link href="/sign-in" onClick={remember} className={buttonStyles("primary", "md")}>
          Sign in
        </Link>
      </div>
    </Dialog>
  );
}
