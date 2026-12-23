"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons/icon";
import { buttonStyles } from "@/components/ui/button-styles";
import { effectiveStatus, OPEN_STATUSES } from "@/lib/firebase/deals";
import { needsMe } from "@/lib/market/deal-actions";
import { closeness, isLive } from "@/lib/market/format";
import { useBlocked, useDeals, useFeed, useMyListings, useNotifications } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import { DealRow } from "./deals-view";
import { useNow } from "./hooks";
import { NewTypeNotice } from "./new-type-notice";
import { PushPrompt } from "./push-prompt";
import { ListingGrid, ListingGridSkeleton } from "./listing-grid";
import { SetupPrompt } from "@/components/session/setup-prompt";
import { SwapLoop } from "@/components/landing/swap-scene";

/** Signed-in home: what needs the member's attention, their items, and what's new nearby. */
export function DashboardView() {
  const profile = useProfile();
  const deals = useDeals();
  const myListings = useMyListings();
  const notifications = useNotifications();
  const nearby = useNearby();
  const now = useNow();

  if (!profile || !deals || !myListings) return <DashboardSkeleton />;

  const waiting = deals.filter((deal) => needsMe(deal, profile.uid, now));
  const open = deals.filter((deal) => OPEN_STATUSES.includes(effectiveStatus(deal, now)));
  const live = myListings.filter(isLive);
  const shelf = myListings.filter((item) => isLive(item) || item.status === "reserved");
  const drafts = myListings.filter((item) => item.status === "draft" || item.status === "paused").length;
  const unread = notifications?.filter((item) => !item.read).length ?? 0;
  const firstName = profile.displayName.split(" ")[0];
  const place = profile.location?.areaName ?? profile.location?.cityName;
  // New members (profile under a day old, or no profile date yet) get a first welcome, not "back".
  const isNew = !profile.createdAt || now - profile.createdAt.getTime() < 24 * 60 * 60 * 1000;

  return (
    <div className="flex flex-col gap-8 sm:gap-10">
      <SetupPrompt className="-mb-4 sm:-mb-6" />
      <NewTypeNotice listings={myListings} />
      <PushPrompt place="home" />
      <div className="flex flex-col gap-3">
        <section className="relative isolate grid items-center gap-2 overflow-hidden rounded-[20px] bg-ink-violet p-5 text-white shadow-lift sm:px-7 sm:py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-6">
          <div
            aria-hidden
            className="bg-dots-night absolute inset-0 -z-10"
          />
          <div
            aria-hidden
            className="absolute -top-24 -right-16 -z-10 size-80 rounded-full bg-spark/60 blur-3xl"
          />
          <div>
          <p className="text-sm font-semibold text-lilac">{place ? `Swapping around ${place}` : isNew ? "Welcome to Zwyp" : "Welcome back"}</p>
          <h1 className="mt-1 font-display text-[2.1rem] leading-[1.05] text-balance sm:text-[2.6rem]">Hi {firstName}</h1>
          <p className="mt-2 max-w-[48ch] text-[15px] leading-relaxed text-white/75">
            {waiting.length > 0
              ? `${waiting.length === 1 ? "One deal is" : `${waiting.length} deals are`} waiting on you. Reply soon, responses close after 48 hours.`
              : live.length > 0
                ? "Nothing is waiting on you right now. Your listings are live for people nearby."
                : "List something you no longer use, to swap or give away."}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {waiting.length > 0 ? (
              <Link href="/deals" className={buttonStyles("inverse", "sm")}>
                <Icon name="swap" className="size-[18px]" />
                Open your deals
              </Link>
            ) : (
              <Link href="/listings/new" className={buttonStyles("inverse", "sm")}>
                <Icon name="plus" className="size-[18px]" />
                List an item
              </Link>
            )}
            <Link
              href="/feed"
              className="inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold text-white ring-1 ring-white/30 ring-inset transition-colors hover:bg-white/10"
            >
              <Icon name="search" className="size-[18px]" />
              Browse items near you
            </Link>
          </div>
          </div>
          <SwapLoop tone="dark" className="-mb-3 hidden w-full sm:block md:-my-4" />
        </section>

        <ul aria-label="At a glance" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <li className="flex"><Count href="/deals" icon="swap" label="Waiting on you" value={waiting.length} highlight={waiting.length > 0} /></li>
          <li className="flex"><Count href="/deals" icon="chat" label="Open deals" value={open.length} /></li>
          <li className="flex"><Count href="/profile" icon="tag" label="Live listings" value={live.length} /></li>
          <li className="flex"><Count href="/notifications" icon="bell" label="Unread alerts" value={unread} highlight={unread > 0} /></li>
        </ul>
      </div>

      {waiting.length > 0 && (
        <Section title="Your move" link={{ href: "/deals", label: "All deals" }}>
          <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {waiting.slice(0, 4).map((deal) => (
              <li key={deal.id}>
                <DealRow deal={deal} uid={profile.uid} now={now} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Your listings" link={{ href: "/profile", label: "Manage all" }}>
        {shelf.length === 0 ? (
          <Empty
            body={
              drafts > 0
                ? `You have ${drafts} draft or paused ${drafts === 1 ? "listing" : "listings"}. Publish one so people nearby can find it.`
                : "List something you no longer use, to swap or give away."
            }
            action={
              <Link href={drafts > 0 ? "/profile" : "/listings/new"} className={buttonStyles("primary", "sm")}>
                {drafts > 0 ? "See my listings" : "List an item"}
              </Link>
            }
          />
        ) : (
          <ListingGrid listings={shelf.slice(0, 5)} showStatus className={FIT_ROWS[4]} />
        )}
      </Section>

      <Section title="New near you" link={{ href: "/feed", label: "Browse all" }}>
        {nearby === null ? (
          <ListingGridSkeleton count={5} />
        ) : nearby.length === 0 ? (
          <Empty body="No one else near you has listed anything yet. New items appear here the moment people list them." />
        ) : (
          <ListingGrid listings={nearby} className={FIT_ROWS[8]} />
        )}
      </Section>
    </div>
  );
}

/** Hides the last cards below the widest screens so rows end evenly (4 columns, then 5). */
const FIT_ROWS = {
  4: "[&>li:nth-child(n+5)]:hidden 2xl:[&>li:nth-child(n+5)]:block",
  8: "[&>li:nth-child(n+9)]:hidden 2xl:[&>li:nth-child(n+9)]:block",
} as const;

function DashboardSkeleton() {
  return (
    <div aria-busy aria-label="Loading your dashboard" className="flex flex-col gap-8 sm:gap-10">
      <div className="flex flex-col gap-3">
        <div className="skeleton h-56 rounded-[20px]" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((index) => (
            <div key={index} className="skeleton h-20 rounded-[14px]" />
          ))}
        </div>
      </div>
      <ListingGridSkeleton count={5} />
    </div>
  );
}

/** The newest listings from other members, closest first. */
function useNearby() {
  const profile = useProfile();
  const blocked = useBlocked();
  const listings = useFeed();
  return useMemo(() => {
    if (!listings || !profile) return null;
    return listings
      .filter((item) => isLive(item) && item.ownerId !== profile.uid && !blocked.has(item.ownerId))
      .map((item, index) => ({ item, index, distance: closeness(profile.location, item.location) }))
      .sort((a, b) => a.distance - b.distance || a.index - b.index)
      .slice(0, 10)
      .map(({ item }) => item);
  }, [listings, profile, blocked]);
}

function Count({
  href,
  icon,
  label,
  value,
  highlight = false,
}: {
  href: string;
  icon: IconName;
  label: string;
  value: number;
  highlight?: boolean;
}) {
  return (
    <Link
      href={href}
      className="group surface relative flex w-full items-center justify-center gap-3 rounded-[14px] px-4 py-3.5 ring-1 ring-white/80 transition-[transform,box-shadow] duration-300 ease-(--ease-out-soft) hover:-translate-y-0.5 hover:shadow-lift sm:p-5"
    >
      <span
          className={clsx(
            "grid size-10 shrink-0 place-items-center rounded-lg transition-transform duration-300 group-hover:rotate-[-8deg]",
            highlight ? "bg-marigold/25 text-ink-violet" : "bg-mist text-violet",
          )}
        >
          <Icon name={icon} className="size-5" />
      </span>
      <span className="flex min-w-0 flex-col items-center gap-1 text-center">
        <span className="font-display text-[1.75rem] leading-none tabular-nums text-ink-violet">{value}</span>
        <span className="truncate text-[13px] text-muted">{label}</span>
      </span>
      <Icon name="arrowRight" className="absolute right-3 top-3 size-4 text-muted opacity-0 transition-[opacity,transform] duration-300 group-hover:translate-x-0.5 group-hover:opacity-100" />
    </Link>
  );
}

function Section({ title, link, children }: { title: string; link: { href: string; label: string }; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-display text-[1.5rem] text-ink-violet sm:text-[1.75rem]">{title}</h2>
        <Link
          href={link.href}
          className="group inline-flex items-center gap-1 rounded-full bg-white/80 px-3.5 py-1.5 text-sm font-semibold text-violet ring-1 ring-line transition-colors hover:bg-white"
        >
          {link.label}
          <Icon name="arrowRight" className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
      {children}
    </section>
  );
}

function Empty({ body, action }: { body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-[16px] border border-dashed border-lilac bg-white/70 p-5 backdrop-blur-sm sm:p-6">
      <p className="max-w-[52ch] text-[15px] leading-relaxed text-muted">{body}</p>
      {action}
    </div>
  );
}
