"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { buttonStyles } from "@/components/ui/button-styles";
import { FormAlert } from "@/components/ui/form-alert";
import { acceptDeal, declineDeal, effectiveStatus } from "@/lib/firebase/deals";
import { dealStatusLabel, formatPrice, LISTING_STATUS_LABEL, timeAgo, timeLeft } from "@/lib/market/format";
import { useDeals } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import type { Deal, Listing } from "@/types/market";
import type { UserProfile } from "@/types/user";
import { STATUS_TONE } from "./deals-view";
import { Dialog } from "./dialog";
import { useListing, useNow } from "./hooks";
import { ListingPhoto } from "./listing-photo";
import { BackLink, EmptyState, PageLoader } from "./page-bits";
import { StatusPill } from "./status-pill";

const nameOf = (deal: Deal) => deal.people[deal.requesterId]?.displayName ?? "Member";

/** What this person would give for the item. */
export function responseTerms(deal: Deal) {
  if (deal.kind === "swap") return `Offers ${deal.offered?.title ?? "an item"}`;
  if (deal.kind === "give") return "Asking for it free";
  return `Asked to buy it for ${formatPrice(deal.price)}`;
}

/** Everyone who responded to one of the member's items. They pick one. */
export function ResponsesView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const listing = useListing(id);
  const profile = useProfile();
  const deals = useDeals();
  const now = useNow();
  // Kept here, not on the card: a card leaves the list while its pick is being saved.
  const [pickError, setPickError] = useState<string | null>(null);

  if (listing === undefined || !profile || !deals) return <PageLoader label="Loading responses" />;
  if (!listing || listing.ownerId !== profile.uid) {
    return (
      <>
        <BackLink href="/deals" label="All deals" />
        <EmptyState title="These responses aren't available" body="Only the owner of an item can see who responded to it." />
      </>
    );
  }

  const responses = deals.filter((deal) => deal.listing.id === id && deal.ownerId === profile.uid);
  const byStatus = (...statuses: string[]) => responses.filter((deal) => statuses.includes(effectiveStatus(deal, now)));
  const picked = byStatus("accepted", "completed")[0];
  const open = byStatus("pending", "countered");
  const closed = byStatus("declined", "expired", "cancelled");

  return (
    <>
      <BackLink href={`/listings/${id}`} label="Back to listing" />
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
        <header className="flex items-center gap-4">
          <ListingPhoto src={listing.photos[0] ?? null} alt="" width={80} ratio={1} className="size-16 shrink-0 rounded-xl sm:size-20" />
          <div className="min-w-0">
            <h1 className="font-display text-[1.9rem] leading-[1.08] text-ink-violet text-balance sm:text-[2.4rem]">{listing.title}</h1>
            <p className="mt-1 text-[15px] text-muted">
              {open.length === 0
                ? "No open responses"
                : `${open.length} ${open.length === 1 ? "person is" : "people are"} waiting for your answer`}
            </p>
          </div>
        </header>

        {picked && (
          <section className="flex flex-wrap items-center gap-4 rounded-[14px] bg-mist/70 p-5">
            <Avatar name={nameOf(picked)} src={picked.people[picked.requesterId]?.photoUrl} size={44} />
            <p className="min-w-0 flex-1 text-[15px] text-ink">
              <span className="font-semibold">
                {picked.status === "completed" ? `This went to ${nameOf(picked)}.` : `You picked ${nameOf(picked)}.`}
              </span>{" "}
              {picked.status === "completed" ? "" : "Agree a time to meet in the chat."}
            </p>
            <Link href={`/deals/${picked.id}`} className={buttonStyles("primary", "sm")}>
              {picked.status === "completed" ? "Open the deal" : "Open the chat"}
            </Link>
          </section>
        )}

        {listing.status === "paused" && open.length > 0 && (
          <p className="rounded-(--radius-field) bg-marigold/15 px-4 py-3 text-sm text-[#7a4f00]">
            This item is paused. Resume it from the listing before you pick someone.
          </p>
        )}

        <FormAlert message={pickError} />

        {open.length > 0 ? (
          <ul className="flex flex-col gap-4">
            {open.map((deal) => (
              <li key={deal.id}>
                <ResponseCard deal={deal} listing={listing} me={profile} deals={deals} others={open.length - 1} now={now} onPickError={setPickError} />
              </li>
            ))}
          </ul>
        ) : (
          !picked && (
            <EmptyState
              title={closed.length ? "Nobody is waiting right now" : "No responses yet"}
              body={
                listing.status === "active"
                  ? "You'll get an alert as soon as someone writes to you about this item."
                  : `This item is ${LISTING_STATUS_LABEL[listing.status].toLowerCase()}, so nobody can respond to it.`
              }
            />
          )
        )}

        {closed.length > 0 && (
          <section aria-labelledby="closed-heading" className="flex flex-col gap-3">
            <h2 id="closed-heading" className="font-semibold text-ink">
              Closed
            </h2>
            <ul className="flex flex-col divide-y divide-line rounded-[14px] bg-white ring-1 ring-line">
              {closed.map((deal) => {
                const status = effectiveStatus(deal, now);
                return (
                  <li key={deal.id}>
                    <Link href={`/deals/${deal.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-mist/40">
                      <Avatar name={nameOf(deal)} src={deal.people[deal.requesterId]?.photoUrl} size={32} />
                      <span className="min-w-0 flex-1 truncate text-sm">
                        <span className="font-semibold text-ink">{nameOf(deal)}</span>{" "}
                        <span className="text-muted">{responseTerms(deal).replace(/^./, (letter) => letter.toLowerCase())}</span>
                      </span>
                      <StatusPill tone={STATUS_TONE[status]}>
                        {status === "cancelled" && deal.cancelledBy === profile.uid ? "Not picked" : dealStatusLabel(status, deal.kind, true)}
                      </StatusPill>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}

type ResponseCardProps = {
  deal: Deal;
  listing: Listing;
  me: UserProfile;
  deals: Deal[];
  /** How many other people are waiting for the same item. */
  others: number;
  now: number;
  onPickError: (message: string | null) => void;
};

function ResponseCard({ deal, listing, me, deals, others, now, onPickError }: ResponseCardProps) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState<"pick" | "decline" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const name = nameOf(deal);
  const waitingOnThem = effectiveStatus(deal, now) === "countered";
  const left = timeLeft(deal.expiresAt, now);

  async function pick() {
    setBusy("pick");
    onPickError(null);
    try {
      await acceptDeal(deal, me, deals);
      router.push(`/deals/${deal.id}`);
    } catch (cause) {
      console.error("Pick failed", cause);
      onPickError(
        deal.offered
          ? `That didn't go through. ${name}'s ${deal.offered.title} may be paused or already in another deal.`
          : "That didn't go through. They may have just withdrawn. Try again.",
      );
      setConfirming(false);
      setBusy(null);
    }
  }

  async function decline() {
    setBusy("decline");
    setError(null);
    try {
      await declineDeal(deal, me);
    } catch (cause) {
      console.error("Decline failed", cause);
      setError("That didn't go through. Try again.");
      setBusy(null);
    }
  }

  return (
    <article className="flex flex-col gap-4 rounded-[16px] bg-white p-5 shadow-card ring-1 ring-line/60">
      <div className="flex items-center gap-3">
        <Link href={`/members/${deal.requesterId}`} className="group flex min-w-0 flex-1 items-center gap-3">
          <Avatar name={name} src={deal.people[deal.requesterId]?.photoUrl} size={44} />
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-semibold text-ink group-hover:underline">{name}</span>
            <span className="text-[13px] text-muted">See profile and reviews</span>
          </span>
        </Link>
        <span className="shrink-0 text-right text-[13px] text-muted">
          {timeAgo(deal.createdAt, now || undefined)}
          {left && <span className="block font-semibold text-[#8a5a00]">{left}</span>}
        </span>
      </div>

      {deal.note && <p className="text-[17px] leading-relaxed whitespace-pre-line text-ink">{deal.note}</p>}

      {deal.kind === "swap" && deal.offered ? (
        <Link href={`/listings/${deal.offered.id}`} className="flex w-fit max-w-full items-center gap-3 rounded-xl bg-mist/60 p-2 pr-4 hover:bg-mist">
          <ListingPhoto src={deal.offered.photo} alt="" width={56} ratio={1} className="size-14 rounded-lg" />
          <span className="min-w-0 truncate text-[15px] font-semibold text-ink">{responseTerms(deal)}</span>
        </Link>
      ) : (
        <p className="text-[15px] font-semibold text-violet">{responseTerms(deal)}</p>
      )}

      {waitingOnThem ? (
        <p className="text-[15px] text-muted">
          You asked for their {deal.counter?.listing.title} instead.{" "}
          <Link href={`/deals/${deal.id}`} className="font-semibold text-violet hover:underline">
            See the offer
          </Link>
        </p>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={() => setConfirming(true)} disabled={busy !== null || listing.status !== "active"}>
            Pick {name}
          </Button>
          {deal.kind === "swap" && (
            <Link href={`/deals/${deal.id}`} className={buttonStyles("secondary", "sm")}>
              Ask for something else
            </Link>
          )}
          <Button size="sm" variant="ghost" onClick={decline} loading={busy === "decline"} disabled={busy !== null}>
            Decline
          </Button>
        </div>
      )}
      <FormAlert message={error} />

      <Dialog open={confirming} onClose={() => setConfirming(false)} title={`Pick ${name}?`}>
        <p className="text-[15px] leading-relaxed text-ink/85">
          {deal.offered
            ? `Your ${deal.listing.title} and their ${deal.offered.title} are reserved, and the chat opens so you can agree a time to meet.`
            : `Your ${deal.listing.title} is reserved for ${name}, and the chat opens so you can agree a time to meet.`}
          {others > 0 &&
            ` ${others === 1 ? "The other person is" : `The other ${others} people are`} told it went to someone else.`}
        </p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setConfirming(false)} disabled={busy === "pick"}>
            Not yet
          </Button>
          <Button onClick={pick} loading={busy === "pick"} loadingLabel="Reserving">
            Pick {name}
          </Button>
        </div>
      </Dialog>
    </article>
  );
}
