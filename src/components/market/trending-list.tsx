"use client";

import Link from "next/link";
import { countOf } from "@/lib/market/format";
import { useBlocked } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import type { TrendingItem } from "@/types/market";
import { useTrending } from "./hooks";
import { ListingPhoto } from "./listing-photo";
import { EmptyState, PageLoader } from "./page-bits";
import { StatusPill } from "./status-pill";

const MOVE: Record<TrendingItem["move"], string | null> = { up: "Up", down: null, same: null, new: "New" };

/** The items people in the member's city are looking at, in order. */
export function TrendingList() {
  const profile = useProfile();
  const blocked = useBlocked();
  const { trending, failed } = useTrending();

  if (failed) return <EmptyState title="Trending didn't load" body="Check your connection, then reload the page." />;
  if (!trending) return <PageLoader label="Loading what's popular" />;
  const items = trending.items.map((item, index) => ({ ...item, rank: index + 1 })).filter((item) => !blocked.has(item.ownerId));
  if (items.length === 0) {
    return (
      <EmptyState
        title={`Nothing is trending in ${trending.city ?? "your city"} yet`}
        body="Items show up here once enough people view them, save them or respond to them."
      />
    );
  }

  return (
    <section aria-labelledby="trending-heading" className="flex max-w-3xl flex-col gap-5">
      <div>
        <h2 id="trending-heading" className="font-display text-[1.6rem] text-ink-violet">
          Popular in {trending.city}
        </h2>
        <p className="text-[15px] text-muted">Based on views, saves and responses in the last two days.</p>
      </div>
      <ol className="surface flex flex-col divide-y divide-line rounded-[18px] px-3 ring-1 ring-white sm:px-5">
        {items.map((item) => (
          <li key={item.id}>
            <Link href={`/listings/${item.id}`} className="group flex items-center gap-3 py-3 sm:gap-5">
              <span className="w-7 shrink-0 text-center font-display text-2xl text-violet tabular-nums">{item.rank}</span>
              <ListingPhoto src={item.photo} alt="" width={72} ratio={1} className="size-16 shrink-0 rounded-xl sm:size-[72px]" />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate font-semibold text-ink group-hover:text-violet">{item.title}</span>
                <span className="text-sm text-muted">
                  {[item.views > 0 && countOf(item.views, "view"), item.responses > 0 && countOf(item.responses, "response")].filter(Boolean).join(", ")}
                </span>
              </span>
              {item.ownerId === profile?.uid ? (
                <StatusPill tone="marigold">Yours</StatusPill>
              ) : (
                MOVE[item.move] && <StatusPill tone="success">{MOVE[item.move]}</StatusPill>
              )}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
