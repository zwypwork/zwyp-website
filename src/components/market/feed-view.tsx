"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { create } from "zustand";
import { Stall } from "@/components/brand/stall";
import { Icon } from "@/components/icons/icon";
import { buttonStyles } from "@/components/ui/button-styles";
import { Select } from "@/components/ui/select";
import { CATEGORIES, categoryLabel } from "@/lib/data/categories";
import { CLOSENESS_LABEL, closeness, isLive } from "@/lib/market/format";
import { useBlocked, useFeed, useFeedFailed, useMyListings } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import type { Listing } from "@/types/market";
import { ListingGrid, ListingGridSkeleton } from "./listing-grid";
import { SetupPrompt } from "@/components/session/setup-prompt";
import { useNow, useTrending } from "./hooks";
import { EmptyState } from "./page-bits";
import { Segmented } from "./segmented";
import { TrendingList } from "./trending-list";

type Kind = "all" | "swap" | "give";
type Range = "anywhere" | "state" | "city" | "area";
type Tab = "all" | "near" | "trending" | "new";

const RANGE_LIMIT: Record<Range, number> = { area: 0, city: 1, state: 2, anywhere: 3 };
const PAGE = 20;
/** One full row on most screens; the whole list has its own tab. */
const TRENDING_ROW = 4;

type Filters = {
  kind: Kind;
  categoryId: string | null;
  range: Range;
  tab: Tab;
  search: string;
  visible: number;
};

const DEFAULTS: Filters = { kind: "all", categoryId: null, range: "anywhere", tab: "all", search: "", visible: PAGE };

/** Kept for the whole visit, so going back to Browse keeps your filters and place. */
const useFilters = create<Filters & { update: (patch: Partial<Filters>) => void; clear: () => void }>()((set) => ({
  ...DEFAULTS,
  update: (patch) => set({ visible: PAGE, ...patch }),
  clear: () => set(({ tab }) => ({ ...DEFAULTS, tab })),
}));

const TABS: { id: Tab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "near", label: "Nearby" },
  { id: "trending", label: "Trending" },
  { id: "new", label: "New" },
];

/** 1 while its owner's coins keep it first. */
const featured = (item: Listing, now: number) => (item.featuredUntil && item.featuredUntil.getTime() > now ? 1 : 0);

type Result = { item: Listing; distance: number };

type FeedViewProps = {
  /** Signed-out visitor: no "near me" filters, and opening a card goes through `onOpen`. */
  guest?: boolean;
  /** Replaces the default page heading. */
  heading?: ReactNode;
  onOpen?: (listing: Listing) => void;
  /** The newest items, sent with the page, to show until the live list arrives. */
  initial?: Listing[];
};

/** Browse: other members' live listings, nearest first, with filters and search. */
export function FeedView({ guest = false, heading, onOpen, initial }: FeedViewProps = {}) {
  const profile = useProfile();
  // Distance needs to know where you are; visitors and members who skipped setup see newest first.
  const place = guest ? null : (profile?.location ?? null);
  const blocked = useBlocked();
  const live = useFeed();
  const listings = live ?? (initial?.length ? initial : null);
  const failed = useFeedFailed();
  const myListings = useMyListings();
  const myLive = myListings?.filter(isLive).length ?? 0;
  const filters = useFilters();
  const { kind, categoryId, search, visible, update, clear } = filters;
  const tab: Tab = place ? filters.tab : "new";
  const range: Range = !place ? "anywhere" : tab === "near" && filters.range !== "area" ? "city" : filters.range;
  const nearestFirst = tab !== "new";
  const now = useNow();
  // Also marks popular items on their cards.
  const { trending } = useTrending(Boolean(place));
  const query = useDeferredValue(search);
  const loaded = Boolean(listings) && (guest || Boolean(profile));

  const results = useMemo<Result[]>(() => {
    if (!listings || !loaded) return [];
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return listings
      .filter((item) => item.ownerId !== profile?.uid && !blocked.has(item.ownerId))
      // Items that were only for sale stay hidden until their owner chooses again.
      .filter(isLive)
      .filter((item) => kind === "all" || item.type === kind || item.type === "either")
      .filter((item) => !categoryId || item.categoryId === categoryId)
      .map((item) => ({ item, distance: closeness(place, item.location) }))
      .filter(({ distance }) => distance <= RANGE_LIMIT[range])
      .filter(({ item }) => {
        if (words.length === 0) return true;
        const haystack =
          `${item.title} ${item.description} ${item.wantInReturn ?? ""} ${categoryLabel(item.categoryId)} ${item.location?.areaName ?? ""} ${item.location?.cityName ?? ""}`.toLowerCase();
        return words.every((word) => haystack.includes(word));
      })
      .sort((a, b) =>
        nearestFirst && a.distance !== b.distance
          ? a.distance - b.distance
          : featured(b.item, now) - featured(a.item, now) || (b.item.createdAt?.getTime() ?? 0) - (a.item.createdAt?.getTime() ?? 0),
      );
  }, [listings, loaded, profile?.uid, place, blocked, kind, categoryId, range, nearestFirst, now, query]);

  const filtered = kind !== "all" || categoryId !== null || filters.range !== "anywhere" || search.trim() !== "";
  // Popular items lead the page until the member starts looking for something.
  const popular = useMemo(() => {
    if (tab !== "all" || filtered || !trending) return [];
    return trending.items
      .flatMap(({ id }) => results.find(({ item }) => item.id === id)?.item ?? [])
      .slice(0, TRENDING_ROW);
  }, [tab, filtered, trending, results]);
  const rest = useMemo(() => results.filter(({ item }) => !popular.includes(item)), [results, popular]);

  const shown = useMemo(() => rest.slice(0, visible), [rest, visible]);
  const groups = useMemo(() => {
    if (!nearestFirst) return [{ label: null as string | null, items: shown.map((result) => result.item) }];
    const byDistance = new Map<number, Listing[]>();
    for (const { item, distance } of shown) byDistance.set(distance, [...(byDistance.get(distance) ?? []), item]);
    return [...byDistance.entries()].map(([distance, items]) => ({
      label: CLOSENESS_LABEL[distance],
      count: rest.filter((result) => result.distance === distance).length,
      items,
    }));
  }, [shown, rest, nearestFirst]);

  const city = place?.cityName;
  const more = rest.length > visible;
  const count = live && tab !== "trending" ? (results.length === 1 ? "1 item" : `${results.length} items`) : undefined;

  return (
    <div className={clsx("flex flex-col gap-6", !guest && "max-sm:gap-4")}>
      <div className={clsx(heading && "flex items-baseline justify-between gap-3")}>
        {heading ?? (
          <Stall
            tone="violet"
            title={city ? `Up for grabs around ${city}` : "Up for grabs on Zwyp"}
            note={count ?? "Offer something of yours in return, or ask for what's being given away."}
            className="!mb-0"
          >
            <Link href="/saved" className={clsx(buttonStyles("inverse", "sm"), place && "max-sm:!hidden")}>
              <Icon name="bookmark" className="size-[18px]" />
              Saved
            </Link>
          </Stall>
        )}
        {heading && count && (
          <p className="shrink-0 text-[15px] font-semibold text-muted tabular-nums" aria-live="polite">
            {count}
          </p>
        )}
      </div>

      {!guest && <SetupPrompt slim />}

      {place && (
        <div className="flex items-center gap-2 sm:self-start">
          <Segmented
            label="Show"
            value={tab}
            onChange={(value) => update({ tab: value })}
            className="min-w-0 flex-1 [&>button]:max-sm:px-1.5"
            options={TABS}
          />
          <Link href="/saved" aria-label="Saved items" className="grid size-12 shrink-0 place-items-center rounded-[13px] bg-white text-ink-violet ring-1 ring-line ring-inset sm:hidden">
            <Icon name="bookmark" className="size-5" />
          </Link>
        </div>
      )}

      {tab === "trending" ? (
        <TrendingList />
      ) : (
        <>
          <FilterBar
            compact={!guest}
            hasRange={Boolean(place) && tab !== "near"}
            profileHasArea={Boolean(place?.areaId)}
            filters={{ kind, categoryId, range, search }}
            update={update}
            clear={filtered ? clear : undefined}
          />

          {failed && !listings ? (
            <EmptyState title="Browse didn't load" body="Check your connection, then reload the page." />
          ) : !loaded || (!live && results.length === 0) ? (
            <ListingGridSkeleton count={10} />
          ) : results.length === 0 && !filtered && !guest && myLive > 0 ? (
            <EmptyState
              title="Nothing from other members yet"
              body={`Your ${myLive === 1 ? "listing is" : `${myLive} listings are`} live, and people near you will see ${myLive === 1 ? "it" : "them"} here. Their items appear on this page the moment they list them.`}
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
                  : "Be the first near you. List something you no longer use, to swap or give away."
              }
              action={
                filtered ? (
                  <button type="button" onClick={clear} className={buttonStyles("secondary", "sm")}>
                    Clear filters
                  </button>
                ) : (
                  <Link href={guest ? "/sign-up" : "/listings/new"} className={buttonStyles("primary", "sm")}>
                    <Icon name="plus" className="size-[18px]" />
                    List an item
                  </Link>
                )
              }
            />
          ) : (
            <div className="flex flex-col gap-12">
              {popular.length > 0 && (
                <section aria-labelledby="trending-now" className="flex flex-col gap-5">
                  <div className="flex items-baseline justify-between gap-4">
                    <h2 id="trending-now" className="font-display text-[1.5rem] leading-tight text-ink-violet sm:text-[1.75rem]">
                      Trending now
                    </h2>
                    <button type="button" onClick={() => update({ tab: "trending" })} className="text-sm font-semibold text-violet hover:underline">
                      See all
                    </button>
                  </div>
                  <ListingGrid listings={popular} priorityCount={TRENDING_ROW} onOpen={onOpen} />
                </section>
              )}
              {groups.map((group, groupIndex) => (
                <section key={group.label ?? "all"} aria-label={group.label ?? "Listings"} className="flex flex-col gap-5">
                  {group.label && (
                    <h2 className="flex items-baseline gap-3 font-display text-[1.5rem] leading-tight text-ink-violet sm:text-[1.75rem]">
                      {group.label}
                      <span className="font-sans text-base font-semibold text-muted tabular-nums">
                        {"count" in group ? group.count : group.items.length}
                      </span>
                    </h2>
                  )}
                  <ListingGrid still={Boolean(initial)} listings={group.items} priorityCount={groupIndex === 0 && popular.length === 0 ? 5 : 0} onOpen={onOpen} />
                </section>
              ))}
              {more && <LoadMore onMore={() => useFilters.setState({ visible: visible + PAGE })} left={rest.length - visible} />}
            </div>
          )}
        </>
      )}
    </div>
  );
}

type FilterBarProps = {
  /** On phones, keeps type and distance behind a button so the items start higher up. */
  compact: boolean;
  /** Whether "how far" means anything here. */
  hasRange: boolean;
  profileHasArea: boolean;
  filters: Omit<Filters, "visible" | "tab">;
  update: (patch: Partial<Filters>) => void;
  clear?: () => void;
};

/** Search and filters; sticks under the header while you scroll the results. */
function FilterBar({ compact, hasRange, profileHasArea, filters, update, clear }: FilterBarProps) {
  const { kind, categoryId, range, search } = filters;
  const rail = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const narrowed = kind !== "all" || (hasRange && range !== "anywhere");

  const scrollRail = (direction: 1 | -1) =>
    rail.current?.scrollBy({ left: direction * rail.current.clientWidth * 0.7, behavior: "smooth" });

  return (
    <div className="z-20 lg:sticky lg:top-[calc(env(safe-area-inset-top)+4.75rem)] flex flex-col gap-2.5 rounded-(--radius-panel) bg-white p-2.5 ring-1 ring-line sm:p-3">
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <div className="flex gap-2 lg:flex-1">
        <label className="relative flex h-12 min-w-0 flex-1 items-center rounded-xl bg-paper transition-shadow focus-within:ring-2 focus-within:ring-spark">
          <span className="sr-only">Search listings</span>
          <Icon name="search" className="pointer-events-none absolute left-3.5 size-[18px] text-muted" />
          <input
            type="search"
            value={search}
            onChange={(event) => update({ search: event.target.value })}
            placeholder="Search guitars, cycles, cameras, or an area…"
            className="h-full w-full rounded-[10px] bg-transparent pr-4 pl-11 text-[15px] outline-none placeholder:text-muted/70 [&::-webkit-search-cancel-button]:hidden"
          />
          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => update({ search: "" })}
              className="absolute right-2 grid size-7 place-items-center rounded-full text-muted hover:bg-mist hover:text-ink-violet"
            >
              <Icon name="close" className="size-4" />
            </button>
          )}
        </label>
        {compact && (
          <button
            type="button"
            aria-expanded={open}
            aria-label={narrowed ? "Filters, some are on" : "Filters"}
            onClick={() => setOpen(!open)}
            className={clsx("relative grid size-12 shrink-0 place-items-center rounded-xl transition-colors sm:hidden", open ? "bg-ink-violet text-white" : "bg-paper text-ink-violet")}
          >
            <Icon name="sliders" className="size-5" />
            {narrowed && <span className="absolute top-2 right-2 size-2.5 rounded-full bg-marigold ring-2 ring-white" />}
          </button>
        )}
        </div>
        <div className={clsx("grid grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap", compact && !open && "max-sm:hidden")}>
          <Segmented
            className="col-span-2 sm:col-span-1"
            label="Listing type"
            value={kind}
            onChange={(value) => update({ kind: value })}
            options={[
              { id: "all", label: "All" },
              { id: "swap", label: "Swap" },
              { id: "give", label: "Give away" },
            ]}
          />
          {hasRange && (
              <Select
                label="How far"
                icon="pin"
                value={range}
                onChange={(value) => update({ range: value })}
                className="col-span-2 min-w-0 sm:col-span-1 sm:min-w-[10.5rem] sm:flex-none"
                options={[
                  { value: "anywhere", label: "Anywhere" },
                  { value: "state", label: "In my state" },
                  { value: "city", label: "In my city" },
                  { value: "area", label: "In my area", disabled: !profileHasArea },
                ]}
              />
          )}
          {clear && (
            <button type="button" onClick={clear} className="col-span-2 h-11 rounded-[10px] px-3 text-sm font-semibold text-violet hover:bg-mist">
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="relative">
        <div
          ref={rail}
          className="flex gap-2 overflow-x-auto scroll-smooth scrollbar-none [mask-image:linear-gradient(90deg,#000_calc(100%-40px),transparent)]"
        >
          <CategoryChip label="Everything" selected={!categoryId} onClick={() => update({ categoryId: null })} />
          {CATEGORIES.map((category) => (
            <CategoryChip
              key={category.id}
              label={category.label}
              selected={categoryId === category.id}
              onClick={() => update({ categoryId: categoryId === category.id ? null : category.id })}
            />
          ))}
          <span className="w-8 shrink-0" />
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden items-center gap-1 lg:flex">
          <button
            type="button"
            aria-label="Earlier categories"
            onClick={() => scrollRail(-1)}
            className="pointer-events-auto grid size-8 place-items-center rounded-full bg-white text-ink-violet ring-1 ring-line hover:bg-mist"
          >
            <Icon name="chevronLeft" className="size-4" />
          </button>
          <button
            type="button"
            aria-label="More categories"
            onClick={() => scrollRail(1)}
            className="pointer-events-auto grid size-8 place-items-center rounded-full bg-white text-ink-violet ring-1 ring-line hover:bg-mist"
          >
            <Icon name="chevronRight" className="size-4" />
          </button>
        </div>
      </div>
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
        "h-10 shrink-0 rounded-[11px] px-4 text-[15px] font-semibold whitespace-nowrap transition-[background-color,color,box-shadow,transform] duration-200 active:scale-95",
        selected ? "bg-violet text-white" : "bg-paper text-ink hover:bg-mist",
      )}
    >
      {label}
    </button>
  );
}

/** Loads the next page when it scrolls near view; the button is there for keyboards. */
function LoadMore({ onMore, left }: { onMore: () => void; left: number }) {
  const ref = useRef<HTMLButtonElement>(null);
  const latest = useRef(onMore);
  useEffect(() => {
    latest.current = onMore;
  });
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver((entries) => entries[0]?.isIntersecting && latest.current(), {
      rootMargin: "600px 0px",
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <button ref={ref} type="button" onClick={onMore} className={clsx(buttonStyles("secondary", "sm"), "mx-auto")}>
      Show more ({left})
    </button>
  );
}
