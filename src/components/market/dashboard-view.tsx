"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons/icon";
import { buttonStyles } from "@/components/ui/button-styles";
import { effectiveStatus, OPEN_STATUSES } from "@/lib/firebase/deals";
import { fetchActiveListings } from "@/lib/firebase/listings";
import { needsMe } from "@/lib/market/deal-actions";
import { closeness } from "@/lib/market/format";
import { useBlocked, useDeals, useMyListings, useNotifications } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import type { Listing } from "@/types/market";
import { DealRow } from "./deals-view";
import { useNow } from "./hooks";
import { ListingCard } from "./listing-card";
import { PageLoader } from "./page-bits";

/** Signed-in home: what needs the member's attention, their items, and what's new nearby. */
export function DashboardView() {
  const profile = useProfile();
  const deals = useDeals();
  const myListings = useMyListings();
  const notifications = useNotifications();
  const nearby = useNearby();
  const now = useNow();

  if (!profile || !deals || !myListings) return <PageLoader label="Loading your dashboard" />;

  const waiting = deals.filter((deal) => needsMe(deal, profile.uid, now));
  const open = deals.filter((deal) => OPEN_STATUSES.includes(effectiveStatus(deal, now)));
  const live = myListings.filter((item) => item.status === "active");
  const shelf = myListings.filter((item) => item.status === "active" || item.status === "reserved");
  const drafts = myListings.filter((item) => item.status === "draft" || item.status === "paused").length;
  const unread = notifications?.filter((item) => !item.read).length ?? 0;
  const firstName = profile.displayName.split(" ")[0];

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-[2.2rem] leading-[1.05] text-ink-violet text-balance sm:text-[2.8rem]">
            Hi {firstName}
          </h1>
          <p className="text-[15px] text-muted">
            {waiting.length > 0
              ? `${waiting.length === 1 ? "One deal is" : `${waiting.length} deals are`} waiting on you.`
              : "Nothing is waiting on you right now."}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/listings/new" className={buttonStyles("primary", "sm")}>
            <Icon name="plus" className="size-[18px]" />
            List an item
          </Link>
          <Link href="/feed" className={buttonStyles("secondary", "sm")}>
            <Icon name="search" className="size-[18px]" />
            Browse items near you
          </Link>
        </div>
      </div>

      <ul aria-label="At a glance" className="grid grid-cols-2 gap-px overflow-hidden rounded-[22px] bg-line ring-1 ring-line lg:grid-cols-4">
        <li className="flex"><Count href="/deals" icon="swap" label="Waiting on you" value={waiting.length} highlight={waiting.length > 0} /></li>
        <li className="flex"><Count href="/deals" icon="chat" label="Open deals" value={open.length} /></li>
        <li className="flex"><Count href="/profile" icon="tag" label="Live listings" value={live.length} /></li>
        <li className="flex"><Count href="/notifications" icon="bell" label="Unread alerts" value={unread} highlight={unread > 0} /></li>
      </ul>

      {waiting.length > 0 && (
        <Section title="Your move" link={{ href: "/deals", label: "All deals" }}>
          <ul className="flex flex-col gap-3">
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
                : "List something you no longer use and say what you'd take for it."
            }
            action={
              <Link href={drafts > 0 ? "/profile" : "/listings/new"} className={buttonStyles("primary", "sm")}>
                {drafts > 0 ? "See my listings" : "List an item"}
              </Link>
            }
          />
        ) : (
          <ListingGrid listings={shelf.slice(0, 4)} />
        )}
      </Section>

      <Section title="New near you" link={{ href: "/feed", label: "Browse all" }}>
        {nearby === null ? (
          <PageLoader label="Loading listings" />
        ) : nearby.length === 0 ? (
          <Empty body="No one else near you has listed anything yet. New items will show up here as people list them." />
        ) : (
          <ListingGrid listings={nearby} />
        )}
      </Section>
    </div>
  );
}

/** The newest four listings from other members, closest first. */
function useNearby() {
  const profile = useProfile();
  const blocked = useBlocked();
  const [listings, setListings] = useState<Listing[] | null>(null);

  useEffect(() => {
    let active = true;
    fetchActiveListings()
      .then((items) => active && setListings(items))
      .catch((error) => {
        console.error("Nearby listings failed to load", error);
        if (active) setListings([]);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!listings || !profile) return listings;
  return listings
    .filter((item) => item.ownerId !== profile.uid && !blocked.has(item.ownerId))
    .map((item, index) => ({ item, index, distance: closeness(profile.location, item.location) }))
    .sort((a, b) => a.distance - b.distance || a.index - b.index)
    .slice(0, 4)
    .map(({ item }) => item);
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
    <Link href={href} className="group flex w-full flex-col gap-3 bg-white p-4 transition-colors hover:bg-mist/40 sm:p-5">
      <span
        className={clsx(
          "grid size-10 place-items-center rounded-xl",
          highlight ? "bg-marigold/25 text-ink-violet" : "bg-mist text-violet",
        )}
      >
        <Icon name={icon} className="size-5" />
      </span>
      <span className="flex flex-col">
        <span className="text-[1.75rem] leading-tight font-semibold tabular-nums text-ink-violet">{value}</span>
        <span className="text-[13px] text-muted">{label}</span>
      </span>
    </Link>
  );
}

function Section({ title, link, children }: { title: string; link: { href: string; label: string }; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-5">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-display text-[1.6rem] text-ink-violet">{title}</h2>
        <Link href={link.href} className="text-sm font-semibold text-violet underline-offset-4 hover:underline">
          {link.label}
        </Link>
      </div>
      {children}
    </section>
  );
}

function ListingGrid({ listings }: { listings: Listing[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
      {listings.map((item) => (
        <li key={item.id}>
          <ListingCard listing={item} />
        </li>
      ))}
    </ul>
  );
}

function Empty({ body, action }: { body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-[22px] border border-dashed border-lilac/70 p-5 sm:p-6">
      <p className="max-w-[52ch] text-[15px] leading-relaxed text-muted">{body}</p>
      {action}
    </div>
  );
}
