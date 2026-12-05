"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { buttonStyles } from "@/components/ui/button-styles";
import { CATEGORIES } from "@/lib/data/categories";
import { fetchActiveListings } from "@/lib/firebase/listings";
import { CLOSENESS_LABEL, closeness } from "@/lib/market/format";
import { useBlocked, useMyListings } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import type { Listing } from "@/types/market";
import { ListingCard } from "./listing-card";
import { EmptyState, PageLoader } from "./page-bits";
import { Segmented } from "./segmented";

type Kind = "all" | "swap" | "buy";
type Range = "anywhere" | "state" | "city" | "area";
type Sort = "nearest" | "newest";

const RANGE_LIMIT: Record<Range, number> = { area: 0, city: 1, state: 2, anywhere: 3 };

/** Home feed: other members' live listings, nearest first, with filters and search. */
export function FeedView() {
  const profile = useProfile();
  const blocked = useBlocked();
  const myListings = useMyListings();
  const myLive = myListings?.filter((item) => item.status === "active").length ?? 0;
  const [listings, setListings] = useState<Listing[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [kind, setKind] = useState<Kind>("all");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [range, setRange] = useState<Range>("anywhere");
  const [sort, setSort] = useState<Sort>("nearest");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    fetchActiveListings()
      .then((items) => active && setListings(items))
      .catch((error) => {
        console.error("Feed failed to load", error);
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const results = useMemo(() => {
    if (!listings || !profile) return [];
    const words = search.toLowerCase().split(/\s+/).filter(Boolean);
    return listings
      .filter((item) => item.ownerId !== profile.uid && !blocked.has(item.ownerId))
      .filter((item) => kind === "all" || (kind === "swap" ? item.type !== "sell" : item.type !== "swap"))
      .filter((item) => !categoryId || item.categoryId === categoryId)
      .map((item) => ({ item, distance: closeness(profile.location, item.location) }))
      .filter(({ distance }) => distance <= RANGE_LIMIT[range])
      .filter(({ item }) => {
        if (words.length === 0) return true;
        const haystack = `${item.title} ${item.description} ${item.wantInReturn ?? ""}`.toLowerCase();
        return words.every((word) => haystack.includes(word));
      })
      .sort((a, b) =>
        sort === "nearest" && a.distance !== b.distance
          ? a.distance - b.distance
          : (b.item.createdAt?.getTime() ?? 0) - (a.item.createdAt?.getTime() ?? 0),
      );
  }, [listings, profile, blocked, kind, categoryId, range, sort, search]);

  const groups = useMemo(() => {
    if (sort === "newest") return [{ label: null, items: results }];
    return [0, 1, 2, 3]
      .map((distance) => ({
        label: CLOSENESS_LABEL[distance],
        items: results.filter((result) => result.distance === distance),
      }))
      .filter((group) => group.items.length > 0);
  }, [results, sort]);

  const city = profile?.location?.cityName;
  const firstName = profile?.displayName.split(" ")[0];
  const filtered = kind !== "all" || categoryId || range !== "anywhere" || search;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-[2.2rem] leading-[1.05] text-ink-violet text-balance sm:text-[2.8rem]">
          {city ? `Up for grabs around ${city}` : "Up for grabs near you"}
        </h1>
        <p className="text-[15px] text-muted">
          {firstName ? `Hi ${firstName}. ` : ""}Offer something of yours, or buy it outright.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative flex h-12 shrink-0 items-center rounded-(--radius-field) lg:flex-1 bg-white ring-1 ring-line ring-inset focus-within:ring-2 focus-within:ring-spark">
            <span className="sr-only">Search listings</span>
            <Icon name="search" className="pointer-events-none absolute left-4 text-muted" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search guitars, cycles, cameras…"
              className="h-full w-full rounded-(--radius-field) bg-transparent pr-4 pl-12 text-[15px] outline-none placeholder:text-muted/70"
            />
          </label>
          <div className="flex flex-wrap gap-3">
            <Segmented
              label="Listing type"
              value={kind}
              onChange={setKind}
              options={[
                { id: "all", label: "All" },
                { id: "swap", label: "Swap" },
                { id: "buy", label: "Buy" },
              ]}
            />
            <select
              aria-label="How far"
              value={range}
              onChange={(event) => setRange(event.target.value as Range)}
              className="h-11 rounded-[14px] bg-mist/70 px-3 text-sm font-semibold text-ink-violet outline-none focus-visible:ring-2 focus-visible:ring-spark"
            >
              <option value="anywhere">Anywhere</option>
              <option value="state">In my state</option>
              <option value="city">In my city</option>
              <option value="area" disabled={!profile?.location?.areaId}>
                In my area
              </option>
            </select>
            <select
              aria-label="Sort by"
              value={sort}
              onChange={(event) => setSort(event.target.value as Sort)}
              className="h-11 rounded-[14px] bg-mist/70 px-3 text-sm font-semibold text-ink-violet outline-none focus-visible:ring-2 focus-visible:ring-spark"
            >
              <option value="nearest">Nearest first</option>
              <option value="newest">Newest first</option>
            </select>
          </div>
        </div>

        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 scrollbar-none sm:mx-0 sm:px-0">
          <CategoryChip label="All categories" selected={!categoryId} onClick={() => setCategoryId(null)} />
          {CATEGORIES.map((category) => (
            <CategoryChip
              key={category.id}
              label={category.label}
              selected={categoryId === category.id}
              onClick={() => setCategoryId(categoryId === category.id ? null : category.id)}
            />
          ))}
        </div>
      </div>

      {failed ? (
        <EmptyState title="The feed didn't load" body="Check your connection, then reload the page." />
      ) : !listings ? (
        <PageLoader label="Loading listings" />
      ) : results.length === 0 && !filtered && myLive > 0 ? (
        <EmptyState
          title="Nothing from other members yet"
          body={`Your ${myLive === 1 ? "listing is" : `${myLive} listings are`} live, and people near you will see ${myLive === 1 ? "it" : "them"} here. Their items will show up in this feed as they list them.`}
          action={
            <Link href="/dashboard" className={buttonStyles("primary", "sm")}>
              Go to your dashboard
            </Link>
          }
        />
      ) : results.length === 0 ? (
        <EmptyState
          title={filtered ? "Nothing matches" : "No listings yet"}
          body={
            filtered
              ? "Try another search, a wider area, or a different category."
              : "Be the first near you. List something you no longer use and say what you'd want for it."
          }
          action={
            filtered ? undefined : (
              <Link href="/listings/new" className={buttonStyles("primary", "sm")}>
                <Icon name="plus" className="size-[18px]" />
                List an item
              </Link>
            )
          }
        />
      ) : (
        <div className="flex flex-col gap-12">
          {groups.map((group, groupIndex) => (
            <section key={group.label ?? "all"} aria-label={group.label ?? "Listings"} className="flex flex-col gap-5">
              {group.label && (
                <h2 className="flex items-baseline gap-3 font-display text-[1.5rem] text-ink-violet">
                  {group.label}
                  <span className="font-sans text-sm text-muted tabular-nums">{group.items.length}</span>
                </h2>
              )}
              <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
                {group.items.map(({ item }, index) => (
                  <li key={item.id}>
                    <ListingCard listing={item} priority={groupIndex === 0 && index < 4} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function CategoryChip({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={clsx(
        "h-9 shrink-0 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors",
        selected ? "bg-violet text-white" : "bg-white text-ink ring-1 ring-line ring-inset hover:ring-lilac",
      )}
    >
      {label}
    </button>
  );
}
