"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { Coin, Gift, Parcel } from "@/components/brand/objects";
import { toneClass, Valance, type Tone } from "@/components/brand/stall";
import { PlateLoader } from "@/components/brand/swap-loader";
import { cardReady, useScratchCards } from "@/components/coins/swap-card";
import { Crowd } from "@/components/landing/market-stalls";
import { Stubs } from "@/components/ui/stubs";
import { buttonStyles } from "@/components/ui/button-styles";
import { effectiveStatus, OPEN_STATUSES } from "@/lib/firebase/deals";
import { needsMe } from "@/lib/market/deal-actions";
import { closeness, isLive } from "@/lib/market/format";
import { useBlocked, useDeals, useFeed, useMyListings, useWallet } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import { DealRow } from "./deals-view";
import { useNow } from "./hooks";
import { NewTypeNotice } from "./new-type-notice";
import { PushPrompt } from "./push-prompt";
import { ListingGrid, ListingGridSkeleton } from "./listing-grid";
import { EmptyRope } from "./page-bits";
import type { ScratchCard } from "@/types/coins";
import { Lights, useSeason } from "@/components/season/season";
import { SetupPrompt } from "@/components/session/setup-prompt";
import { SwapLoop } from "@/components/landing/swap-scene";

/** Signed-in home: what needs the member's attention, their items, and what's new nearby. */
export function DashboardView() {
  const profile = useProfile();
  const deals = useDeals();
  const myListings = useMyListings();
  const wallet = useWallet();
  const nearby = useNearby();
  const now = useNow();
  const cards = useScratchCards();
  const greeting = useSeason() === "new-year" ? "Happy New Year," : "Hi";

  if (!profile || !deals || !myListings) return <DashboardSkeleton />;

  const waiting = deals.filter((deal) => needsMe(deal, profile.uid, now));
  const open = deals.filter((deal) => OPEN_STATUSES.includes(effectiveStatus(deal, now)));
  const live = myListings.filter(isLive);
  const shelf = myListings.filter((item) => isLive(item) || item.status === "reserved");
  const drafts = myListings.filter((item) => item.status === "draft" || item.status === "paused").length;
  const firstName = profile.displayName.split(" ")[0];
  const place = profile.location?.areaName ?? profile.location?.cityName;

  return (
    <div className="flex flex-col gap-9 sm:gap-12">
      <div>
        <header className="stall bleed tone-ink -mt-(--main-top)">
          <Lights />
          <div className="stall-top overflow-hidden">
            <div className="shell grid items-end gap-x-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div className="self-center pt-6 md:py-8">
                <h1 className="font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.02] tracking-[-0.01em] text-balance break-words">
                  {greeting} {firstName}
                </h1>
                <p className="mt-2 max-w-[44ch] text-[1.0625rem] leading-relaxed text-white/90">
                  {waiting.length > 0
                    ? `${waiting.length === 1 ? "One deal is" : `${waiting.length} deals are`} waiting on you. Reply soon, responses close after 48 hours.`
                    : live.length > 0
                      ? `Nothing is waiting on you. Your ${live.length === 1 ? "listing is" : "listings are"} up for people ${place ? `around ${place}` : "nearby"}.`
                      : "List something you no longer use, to swap or give away."}
                </p>
                <div className="mt-5 flex flex-wrap gap-4">
                  {waiting.length > 0 ? (
                    <Link href="/deals" className={buttonStyles("inverse")}>
                      Open your deals
                    </Link>
                  ) : (
                    <Link href="/listings/new" className={buttonStyles("inverse")}>
                      List an item
                    </Link>
                  )}
                  <Link href="/feed" className={clsx(buttonStyles("ghost"), "!px-4 !text-white hover:!bg-white/15")}>
                    Browse items
                  </Link>
                </div>
              </div>
              <SwapLoop tone="dark" className="mx-auto [--legs:var(--color-lilac)] mt-2 -mb-1 w-full max-w-md md:mt-0 md:max-w-none" />
            </div>
          </div>
          <Valance />
        </header>

        <Stubs
          label="At a glance"
          className="mt-5 sm:mt-6"
          items={[
            { href: "/deals", label: "Your move", value: waiting.length, highlight: waiting.length > 0 },
            { href: "/deals", label: "Open deals", value: open.length },
            { href: "/profile", label: "Live items", value: live.length },
            { href: "/coins", label: "Coins", value: wallet?.available ?? 0 },
          ]}
        />
      </div>

      <SetupPrompt />
      <Showcase coins={wallet?.available ?? 0} card={cards?.find((card) => cardReady(card, now))} />

      <PushPrompt place="home" />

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

      <NewTypeNotice listings={myListings} />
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
    <div aria-busy aria-label="Loading your dashboard" className="flex flex-col gap-9 sm:gap-12">
      <div>
        <div className="stall bleed tone-ink -mt-(--main-top)">
          <Lights />
          <div className="stall-top grid h-[25rem] place-items-center md:h-72">
            <PlateLoader label="Loading your dashboard" />
          </div>
          <Valance />
        </div>
        <div className="mt-5 flex sm:mt-6">
          {[0, 1, 2, 3].map((index) => (
            <div key={index} className="skeleton h-21 flex-1 rounded-[16px]" />
          ))}
        </div>
      </div>
      <ListingGridSkeleton count={4} />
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

/** What else there is to do here: coins, the Shop, giving away and Community. */
function Showcase({ coins, card }: { coins: number; card?: ScratchCard }) {
  return (
    <section aria-labelledby="showcase-heading" className="flex flex-col gap-4 sm:gap-5">
      <h2 id="showcase-heading" className={SECTION_TITLE}>
        Around the market
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-12 lg:grid-rows-[15rem_15rem]">
        <Booth
          href={card ? `/coins/cards/${card.id}` : "/coins"}
          tone="marigold"
          title={card ? "You have a card to scratch" : coins > 0 ? `${coins} coins to spend` : "Swap and win coins"}
          body={card ? `From your swap with ${card.withName}. There are coins inside.` : "Every finished swap gives you both a card to scratch. Use the coins in the Shop, or to show your item first."}
          isNew
          className="col-span-2 min-h-60 lg:col-span-5 lg:row-span-2"
          art={<Coin size={170} className="absolute right-5 bottom-5 max-lg:origin-bottom-right max-lg:scale-[0.62] lg:right-10 lg:bottom-10" />}
          roomy
        />
        <Booth
          href="/shop"
          tone="rani"
          title="The Shop is open"
          body="New things from small brands. Your coins take money off."
          isNew
          className="col-span-2 min-h-56 lg:col-span-7"
          art={<Parcel size={118} className="absolute right-8 bottom-6 max-lg:origin-bottom-right max-lg:scale-[0.8] lg:right-16 lg:bottom-9" />}
        />
        <Booth
          href="/listings/new"
          tone="leaf"
          title="Give it away"
          body="Free to someone who needs it."
          className="min-h-60 lg:col-span-4"
          art={<Gift size={96} className="absolute right-6 bottom-5 max-lg:origin-bottom-right max-lg:scale-[0.8] lg:right-10 lg:bottom-7" />}
        />
        <Booth href="/community" tone="sky" title="Community" body="Ask for something." isNew className="min-h-60 lg:col-span-3" art={<Crowd className="absolute right-2 bottom-0 !w-36 lg:!w-44" />} />
      </div>
    </section>
  );
}

function Booth({ href, tone, title, body, isNew, art, roomy, className }: { href: string; tone: Tone; title: string; body: string; isNew?: boolean; art: ReactNode; roomy?: boolean; className?: string }) {
  return (
    <Link href={href} className={clsx("wakes group relative isolate block overflow-hidden rounded-(--radius-panel) bg-(--stall) p-4 text-(--stall-ink) sm:p-6", toneClass(tone), className)}>
      <span className="flex flex-wrap-reverse items-center gap-x-3 gap-y-2">
        <span className={clsx("font-display leading-[1.06] text-balance", roomy ? "max-w-[12ch] text-[1.7rem] lg:text-[2.5rem]" : "max-w-[13ch] text-[1.35rem] sm:text-[1.6rem]")}>{title}</span>
        {isNew && <span className="shrink-0 rounded-md bg-white px-2 py-0.5 text-[13px] font-bold text-ink-violet">New</span>}
      </span>
      <span className={clsx("mt-2 block text-[15px] leading-snug", roomy ? "max-w-[34ch] sm:text-base" : "max-w-[30ch]")}>{body}</span>
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 block">
        {art}
      </span>
    </Link>
  );
}

const SECTION_TITLE = "font-display text-[1.5rem] leading-tight text-ink-violet sm:text-[1.9rem]";

function Section({ title, link, children }: { title: string; link: { href: string; label: string }; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 sm:gap-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className={SECTION_TITLE}>{title}</h2>
        <Link href={link.href} className="inline-flex min-h-10 shrink-0 items-center text-[15px] font-semibold text-violet underline-offset-4 hover:underline">
          {link.label}
        </Link>
      </div>
      {children}
    </section>
  );
}

function Empty({ body, action }: { body: string; action?: ReactNode }) {
  return (
    <div className="relative flex flex-col items-start gap-4 rounded-(--radius-panel) bg-white px-5 pt-12 pb-6 sm:px-7">
      <EmptyRope />
      <p className="max-w-[52ch] text-base leading-relaxed text-ink/85">{body}</p>
      {action}
    </div>
  );
}
