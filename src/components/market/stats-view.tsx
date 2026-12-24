"use client";

import Link from "next/link";
import { use } from "react";
import { buttonStyles } from "@/components/ui/button-styles";
import { countOf, isLive, timeAgo } from "@/lib/market/format";
import { useDeals } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import { FeatureButton } from "./feature-button";
import { useListing, useNow, useStats, useTrending } from "./hooks";
import { ListingPhoto } from "./listing-photo";
import { BackLink, EmptyState, PageLoader } from "./page-bits";

const DAY_MS = 86400_000;
const INDIA_MS = 5.5 * 3600_000;

/** How an item is doing, for its owner. */
export function StatsView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const listing = useListing(id);
  const profile = useProfile();
  const mine = Boolean(listing && profile && listing.ownerId === profile.uid);
  const stats = useStats(mine ? id : null);
  const deals = useDeals();
  const { trending } = useTrending(mine);
  const now = useNow();

  if (listing === undefined || !profile || (mine && stats === undefined)) return <PageLoader label="Loading views" />;
  if (!listing || !mine) {
    return (
      <>
        <BackLink href="/feed" label="Back to Browse" />
        <EmptyState title="Only the owner can see this" body="Views and saves are private to the person who listed the item." />
      </>
    );
  }

  const responses = (deals ?? []).filter((deal) => deal.listing.id === id).length;
  const rank = (trending?.items.findIndex((item) => item.id === id) ?? -1) + 1;
  const totals = [
    { label: "Views", value: stats?.views ?? 0 },
    { label: "Responses", value: responses },
    { label: "Saves", value: stats?.saves ?? 0 },
  ];

  return (
    <div className="mx-auto w-full max-w-2xl">
      <BackLink href={`/listings/${id}`} label="Back to the item" />
      <div className="surface flex flex-col gap-8 rounded-[20px] p-5 ring-1 ring-white sm:p-8">
        <div className="flex items-center gap-4">
          <ListingPhoto src={listing.photos[0] ?? null} alt="" width={80} ratio={1} className="size-20 shrink-0 rounded-xl" />
          <div className="min-w-0">
            <h1 className="font-display text-[1.8rem] leading-tight text-ink-violet text-balance">{listing.title}</h1>
            <p className="text-[15px] text-muted">Listed {timeAgo(listing.createdAt)}</p>
          </div>
        </div>

        <dl className="grid grid-cols-3 divide-x divide-line rounded-[14px] bg-mist/50 py-4 ring-1 ring-line/70">
          {totals.map((total) => (
            <div key={total.label} className="flex flex-col-reverse px-4 sm:px-6">
              <dt className="text-sm text-muted">{total.label}</dt>
              <dd className="font-display text-[1.9rem] leading-tight text-ink-violet tabular-nums">{total.value}</dd>
            </div>
          ))}
        </dl>

        <ViewsByDay days={stats?.days ?? {}} now={now} />

        {rank > 0 && (
          <p className="rounded-xl bg-marigold/15 px-4 py-3 text-[15px] font-semibold text-[#7a4f00]">
            Number {rank} on Trending in {trending?.city}
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <Link href={`/listings/${id}/responses`} className={buttonStyles("primary", "md")}>
            {responses ? `View ${countOf(responses, "response")}` : "View responses"}
          </Link>
          {isLive(listing) && <FeatureButton listing={listing} now={now} size="md" />}
        </div>
      </div>
    </div>
  );
}

/** Views on each of the last seven days in India, today last. */
function ViewsByDay({ days, now }: { days: Record<string, number>; now: number }) {
  if (now === 0) return null;
  const week = Array.from({ length: 7 }, (_, index) => {
    const at = new Date(now + INDIA_MS - (6 - index) * DAY_MS);
    return {
      key: at.toISOString().slice(0, 10),
      label: index === 6 ? "Today" : at.toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" }),
      views: days[at.toISOString().slice(0, 10)] ?? 0,
    };
  });
  const most = Math.max(...week.map((day) => day.views), 1);

  return (
    <section aria-labelledby="week-heading" className="flex flex-col gap-3">
      <h2 id="week-heading" className="font-semibold text-ink">
        Views this week
      </h2>
      <ol className="grid grid-cols-7 gap-2">
        {week.map((day) => (
          <li key={day.key} className="flex flex-col items-center gap-1.5 text-[13px] text-muted">
            <span className="flex h-32 w-full flex-col items-center justify-end gap-1 border-b border-line">
              <span className="font-semibold text-ink tabular-nums">{day.views}</span>
              <span className="w-full max-w-9 rounded-t-[4px] bg-violet" style={{ height: `${(day.views / most) * 75}%` }} />
            </span>
            {day.label}
          </li>
        ))}
      </ol>
    </section>
  );
}
