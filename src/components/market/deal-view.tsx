"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { use, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import {
  acceptDeal,
  cancelDeal,
  counterDeal,
  declineDeal,
  effectiveStatus,
  itemOf,
  markDealDone,
  otherParty,
  recordExpiry,
  sendMessage,
} from "@/lib/firebase/deals";
import { submitRating } from "@/lib/firebase/ratings";
import { dealStatusLabel, formatPrice, timeAgo, timeLeft } from "@/lib/market/format";
import { useDeals } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import type { Deal, DealKind, Listing, ListingSnapshot } from "@/types/market";
import type { UserProfile } from "@/types/user";
import { STATUS_TONE } from "./deals-view";
import { Dialog } from "./dialog";
import { useDeal, useMemberListings, useMessages, useNow } from "./hooks";
import { ListingPhoto } from "./listing-photo";
import { SwapCard } from "@/components/coins/swap-card";
import { TextArea } from "@/components/shop/bits";
import { BackLink, EmptyState, PageLoader, PageTitle } from "./page-bits";
import { ReportDialog } from "./report-dialog";
import { Rope } from "./listing-detail";
import { StatusPill } from "./status-pill";

const DISPUTE_DAYS = 7;

const KIND_LABEL: Record<DealKind, string> = { swap: "Swap", give: "Give-away", buy: "Purchase" };

/** What each side taps once they've met. */
const DONE_LABEL: Record<DealKind, string> = {
  swap: "Mark swap completed",
  give: "Mark as handed over",
  buy: "Mark as done",
};

/** The question asked before it counts, and the answer that confirms it. */
const DONE_ASK: Record<DealKind, { title: string; yes: string }> = {
  swap: { title: "Did the swap happen?", yes: "Yes, swap completed" },
  give: { title: "Was it handed over?", yes: "Yes, handed over" },
  buy: { title: "Is the sale done?", yes: "Yes, it's done" },
};

export function DealView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const deal = useDeal(id);
  const profile = useProfile();

  // Record an expiry the clock has already passed, so both inboxes agree.
  const shouldRecordExpiry = deal && profile && effectiveStatus(deal) === "expired" && deal.status !== "expired";
  useEffect(() => {
    if (shouldRecordExpiry && deal) recordExpiry(deal).catch(() => undefined);
  }, [shouldRecordExpiry, deal]);

  if (deal === undefined || !profile) return <PageLoader />;
  if (!deal) {
    return (
      <>
        <BackLink href="/deals" label="All deals" />
        <EmptyState title="This deal isn't available" body="It may belong to someone else, or the link is wrong." />
      </>
    );
  }

  const status = effectiveStatus(deal);
  const other = otherParty(deal, profile.uid);
  const chatOpen = status === "accepted" || status === "completed";

  return (
    <>
      <PageTitle
        tone={deal.kind === "give" ? "leaf" : "violet"}
        title={`${KIND_LABEL[deal.kind]} with ${other.displayName}`}
        back={{ href: "/deals", label: "All deals" }}
        note={`Started ${timeAgo(deal.createdAt)}`}
      >
        <StatusPill tone={STATUS_TONE[status] === "marigold" ? "marigold" : "white"} className="!h-9 !px-3 !text-[15px]">
          {dealStatusLabel(status, deal.kind, deal.ownerId === profile.uid)}
        </StatusPill>
      </PageTitle>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10">
        <div className="flex flex-col gap-6 self-start">
          <Items deal={deal} uid={profile.uid} />

          <Link
            href={`/members/${other.uid}`}
            className="row-card"
          >
            <Avatar name={other.displayName} src={other.photoUrl} size={44} />
            <span className="flex flex-col">
              <span className="font-semibold text-ink">{other.displayName}</span>
              <span className="text-[13px] text-muted">See profile and reviews</span>
            </span>
            <Icon name="chevronRight" className="ml-auto text-muted" />
          </Link>

          {deal.note && (
            <blockquote className="rounded-2xl rounded-bl-sm bg-white px-5 py-4 text-[1.0625rem] leading-relaxed text-ink ring-1 ring-line">
              <span className="mb-1 block text-sm text-muted">
                {deal.requesterId === profile.uid ? "What you wrote" : `What ${other.displayName} wrote`}
              </span>
              {deal.note}
            </blockquote>
          )}

          <NextStep deal={deal} me={profile} />
        </div>

        <div className="flex flex-col gap-4 lg:sticky lg:top-20 lg:self-start">
          {chatOpen ? (
            <Chat deal={deal} me={profile} closed={status === "completed"} />
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-(--radius-panel) bg-white px-6 py-12 text-center ring-1 ring-line">
              <Icon name="chat" className="size-9 text-violet" />
              <p className="max-w-[34ch] text-[15px] text-muted">
                {status === "pending" || status === "countered"
                  ? deal.ownerId === profile.uid
                    ? "The chat opens once you pick someone. Then you can agree on a time and place."
                    : "The chat opens if you're picked. Then you can agree on a time and place."
                  : "This deal is closed."}
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function ItemTile({ item, label }: { item: ListingSnapshot | null; label: string }) {
  if (!item) return null;
  return (
    <Link href={`/listings/${item.id}`} className="group relative flex min-w-0 flex-1 flex-col pt-8">
      <Rope />
      <span className="flex flex-1 origin-top flex-col overflow-hidden rounded-b-2xl bg-white transition-transform duration-500 ease-(--ease-settle) [clip-path:polygon(0_28px,28px_0,calc(100%-28px)_0,100%_28px,100%_100%,0_100%)] group-hover:rotate-[-1.5deg]">
        <ListingPhoto src={item.photo} alt="" width={320} ratio={1} className="w-full" />
        <span className="flex flex-col gap-0.5 px-3.5 pt-2.5 pb-3.5">
          <span className="text-sm text-muted">{label}</span>
          <span className="line-clamp-2 leading-snug font-bold text-ink">{item.title}</span>
        </span>
      </span>
    </Link>
  );
}

function Items({ deal, uid }: { deal: Deal; uid: string }) {
  const iOwnTarget = deal.ownerId === uid;
  const ownerName = deal.people[deal.ownerId]?.displayName ?? "Owner";
  const requesterName = deal.people[deal.requesterId]?.displayName ?? "Member";

  if (deal.kind === "give") {
    return (
      <div className="flex items-center gap-5">
        <div className="w-1/2">
          <ItemTile item={deal.listing} label={iOwnTarget ? "You give" : `${ownerName} gives`} />
        </div>
        <div className="flex flex-col items-start gap-2">
          <span className="grid size-11 place-items-center rounded-full bg-violet text-white">
            <Icon name="gift" />
          </span>
          <span className="font-display text-xl leading-tight text-ink-violet">
            Free{iOwnTarget ? `, for ${requesterName}` : ", for you"}
          </span>
        </div>
      </div>
    );
  }

  if (deal.kind === "buy") {
    return (
      <div className="flex items-center gap-5">
        <div className="w-1/2">
          <ItemTile item={deal.listing} label={iOwnTarget ? "Your item" : `${ownerName}'s item`} />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[13px] text-muted">Price, paid at the meet-up</span>
          <span className="font-display text-3xl text-ink-violet tabular-nums">{formatPrice(deal.price)}</span>
        </div>
      </div>
    );
  }

  // While a counter is open, show the item that was asked for instead.
  const countering = deal.status === "countered" && deal.counter;
  const offered = countering ? deal.counter!.listing : deal.offered;
  const offeredLabel = countering
    ? iOwnTarget
      ? `You asked for ${requesterName}'s`
      : `${ownerName} asks for your`
    : iOwnTarget
      ? `${requesterName} gives`
      : "You give";

  return (
    <div className="relative flex items-stretch gap-3 sm:gap-6">
      <ItemTile item={deal.listing} label={iOwnTarget ? "You give" : `${ownerName} gives`} />
      <span className="absolute top-1/2 left-1/2 z-[3] -mt-7 -ml-7 grid size-14 place-items-center rounded-full border-4 border-paper bg-violet text-white">
        <Icon name="swap" className="size-6" strokeWidth={2.2} />
      </span>
      <ItemTile item={offered} label={offeredLabel} />
    </div>
  );
}

/** Explains where the deal stands and shows the actions open to this member. */
function NextStep({ deal, me }: { deal: Deal; me: UserProfile }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [countering, setCountering] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [confirmDone, setConfirmDone] = useState(false);
  const [comment, setComment] = useState("");
  const [reporting, setReporting] = useState(false);
  const myDeals = useDeals();
  const now = useNow();

  const status = effectiveStatus(deal, now);
  const other = otherParty(deal, me.uid);
  const iOwn = deal.ownerId === me.uid;
  const left = timeLeft(deal.expiresAt, now);
  // Other people waiting on the same item.
  const rivals = (myDeals ?? []).filter(
    (rival) =>
      rival.id !== deal.id &&
      rival.listing.id === deal.listing.id &&
      rival.ownerId === me.uid &&
      ["pending", "countered"].includes(effectiveStatus(rival, now)),
  ).length;

  async function run(name: string, action: () => Promise<void>, failure: string) {
    setBusy(name);
    setError(null);
    try {
      await action();
    } catch (cause) {
      console.error(`${name} failed`, cause);
      setError(failure);
    } finally {
      setBusy(null);
    }
  }

  const accept = () =>
    run(
      "accept",
      () => acceptDeal(deal, me, myDeals ?? []),
      "That didn't go through. One of the items may be paused, or already reserved in another deal.",
    );
  const decline = () => run("decline", () => declineDeal(deal, me), "That didn't go through. Try again.");
  const cancel = () =>
    run(
      "cancel",
      async () => {
        await cancelDeal(deal, me);
        setConfirmCancel(false);
      },
      "That didn't go through. Try again.",
    );
  const done = () =>
    run(
      "done",
      async () => {
        await markDealDone(deal, me, comment);
        setConfirmDone(false);
      },
      "That didn't save. Try again.",
    );

  let panel: React.ReactNode = null;

  if (status === "pending" && iOwn) {
    panel = (
      <Step
        title={deal.kind === "swap" ? `Swap with ${other.displayName}?` : deal.kind === "give" ? `Give it to ${other.displayName}?` : "Confirm the sale?"}
        body={
          deal.kind === "swap"
            ? `Picking ${other.displayName} reserves both items and opens the chat. You can also ask for something else of theirs.`
            : deal.kind === "give"
              ? `Picking ${other.displayName} reserves the item for them and opens the chat.`
              : `Confirm to reserve the item for ${other.displayName} and open the chat. They pay ${formatPrice(deal.price)} when you meet.`
        }
        aside={left && `${left} to reply`}
      >
        <Button onClick={accept} loading={busy === "accept"} disabled={busy !== null}>
          {deal.kind === "buy" ? "Confirm sale" : `Pick ${other.displayName}`}
        </Button>
        {deal.kind === "swap" && (
          <Button variant="secondary" onClick={() => setCountering(true)} disabled={busy !== null}>
            Ask for something else
          </Button>
        )}
        <Button variant="ghost" onClick={decline} loading={busy === "decline"} disabled={busy !== null}>
          Decline
        </Button>
        {rivals > 0 && (
          <Link href={`/listings/${deal.listing.id}/responses`} className="w-full text-sm font-semibold text-violet hover:underline">
            See all {rivals + 1} responses
          </Link>
        )}
      </Step>
    );
  } else if (status === "pending") {
    panel = (
      <Step
        title={`Waiting for ${other.displayName}`}
        body={`They read every response and pick one person${deal.kind === "swap" ? ", or ask for a different item of yours" : ""}. You'll get an alert either way.`}
        aside={left && `${left} to reply`}
      >
        <Button variant="secondary" onClick={cancel} loading={busy === "cancel"} disabled={busy !== null}>
          Withdraw response
        </Button>
      </Step>
    );
  } else if (status === "countered" && deal.counter) {
    const counterItem = deal.counter.listing;
    panel = iOwn ? (
      <Step
        title={`Waiting for ${other.displayName}`}
        body={`You asked for their ${counterItem.title} instead. They can accept or decline.`}
        aside={left && `${left} to reply`}
      />
    ) : (
      <Step
        title={`${other.displayName} would rather have your ${counterItem.title}`}
        body={deal.counter.note ?? `Accept to swap your ${counterItem.title} for their ${deal.listing.title}.`}
        aside={left && `${left} to reply`}
      >
        <div className="flex w-full items-center gap-3 rounded-xl bg-white p-3 ring-1 ring-line">
          <ListingPhoto src={counterItem.photo} alt="" width={48} ratio={1} className="size-12 rounded-lg" />
          <span className="text-sm font-semibold text-ink">{counterItem.title}</span>
        </div>
        <Button onClick={accept} loading={busy === "accept"} disabled={busy !== null}>
          Accept counter offer
        </Button>
        <Button variant="ghost" onClick={decline} loading={busy === "decline"} disabled={busy !== null}>
          Decline
        </Button>
      </Step>
    );
  } else if (status === "accepted") {
    const iDone = deal.doneBy.includes(me.uid);
    const theyDone = deal.doneBy.includes(other.uid);
    const stalled =
      theyDone && !iDone && deal.firstDoneAt && now - deal.firstDoneAt.getTime() > DISPUTE_DAYS * 86400000;
    const otherStalled =
      iDone && !theyDone && deal.firstDoneAt && now - deal.firstDoneAt.getTime() > DISPUTE_DAYS * 86400000;

    panel = (
      <Step
        title={iDone ? `Waiting for ${other.displayName} to confirm` : deal.kind === "swap" ? "Meet up, then confirm the swap" : "Meet up, then confirm the handover"}
        body={
          iDone
            ? "Once they confirm too, the deal completes and you can rate each other."
            : theyDone
              ? `${other.displayName} has confirmed. Confirm too once ${deal.kind === "swap" ? "you've swapped" : iOwn ? "you've handed it over" : "you have it"}.`
              : "Agree a time and a busy public place in the chat. Check the item before you hand anything over."
        }
      >
        {stalled && (
          <p className="w-full rounded-xl bg-[#fff0d1] px-4 py-3 text-sm text-[#8a4b00]">
            {other.displayName} marked this done over a week ago. Confirm it, or tell us if something went wrong.
          </p>
        )}
        {otherStalled && (
          <p className="w-full rounded-xl bg-[#fff0d1] px-4 py-3 text-sm text-[#8a4b00]">
            It&apos;s been over a week. If the meet-up didn&apos;t happen, report it so the team can help.
          </p>
        )}
        {!iDone && (
          <Button onClick={() => setConfirmDone(true)} disabled={busy !== null} leading={<Icon name="check" className="size-[18px]" />}>
            {DONE_LABEL[deal.kind]}
          </Button>
        )}
        {/* Either side can call it off until both confirm, even after marking it done. */}
        <Button variant="ghost" onClick={() => setConfirmCancel(true)} disabled={busy !== null}>
          {iDone ? "It didn't happen, cancel the deal" : "Cancel deal"}
        </Button>
        {(stalled || otherStalled) && (
          <Button variant="secondary" onClick={() => setReporting(true)}>
            Raise an issue
          </Button>
        )}
      </Step>
    );
  } else if (status === "completed") {
    panel = deal.ratedBy.includes(me.uid) ? (
      <Step
        title={deal.kind === "swap" ? "Swapped" : deal.kind === "give" ? "Handed over" : "Sold"}
        body={`Thanks for rating ${other.displayName}. Your review is on their profile.`}
      />
    ) : (
      <RateForm deal={deal} me={me} />
    );
    if (deal.kind === "swap") {
      panel = (
        <>
          <SwapCard cardId={`${deal.id}_${me.uid}`} now={now} />
          {panel}
        </>
      );
    }
  } else {
    const mine = itemOf(deal, me.uid);
    const messages: Record<string, string> = {
      declined:
        iOwn === (deal.counter === null)
          ? `You declined this.${mine ? ` Nothing changes for your ${mine.title}.` : ""}`
          : `${other.displayName} declined.${mine ? ` Nothing changes for your ${mine.title}.` : ""}`,
      expired: `No answer in 48 hours, so this closed.${iOwn ? "" : " If the item is still up, you can write to them again."}`,
      cancelled:
        deal.cancelledBy === "zwyp"
          ? "Zwyp closed this because an item in it is no longer listed. Your own items stay listed."
          : deal.cancelledBy === me.uid
            ? "This closed on your side: you called it off, or an item in it went to someone else."
            : `This closed on ${other.displayName}'s side: they called it off, or an item in it went to someone else.${
                mine ? ` Your ${mine.title} isn't reserved for it.` : ""
              }`,
    };
    panel = <Step title={dealStatusLabel(status, deal.kind)} body={messages[status] ?? ""} />;
  }

  return (
    <div className="flex flex-col gap-4">
      {panel}
      {!confirmDone && <FormAlert message={error} />}
      <button
        type="button"
        onClick={() => setReporting(true)}
        className="flex w-fit items-center gap-1.5 text-sm text-muted hover:text-danger"
      >
        <Icon name="flag" className="size-4" />
        Report {other.displayName}
      </button>

      <CounterDialog deal={deal} me={me} open={countering} onClose={() => setCountering(false)} />
      <Dialog open={confirmDone} onClose={() => setConfirmDone(false)} title={DONE_ASK[deal.kind].title}>
        <p className="text-[15px] leading-relaxed text-ink/85">
          {deal.doneBy.includes(other.uid)
            ? `${other.displayName} has already confirmed, so your answer finishes the deal.`
            : `The deal finishes once ${other.displayName} confirms too.`}
          {deal.kind === "swap" && " Then you can each open a scratch card, if this swap counts for coins."}
        </p>
        <TextArea
          label="Add a comment (optional)"
          hint={`${other.displayName} sees it in your chat${deal.doneBy.includes(other.uid) ? ", which closes after this" : ""}.`}
          rows={3}
          maxLength={300}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
        />
        <FormAlert message={error} />
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            onClick={() => {
              setConfirmDone(false);
              setReporting(true);
            }}
            disabled={busy !== null}
          >
            Report a problem
          </Button>
          <Button onClick={done} loading={busy === "done"} loadingLabel="Saving">
            {DONE_ASK[deal.kind].yes}
          </Button>
        </div>
      </Dialog>
      <Dialog open={confirmCancel} onClose={() => setConfirmCancel(false)} title="Cancel this deal?">
        <p className="text-[15px] leading-relaxed text-ink/85">
          {deal.kind === "swap" ? "Both items stop being reserved" : "The item stops being reserved"} and {other.displayName} gets an alert.
        </p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setConfirmCancel(false)}>
            Keep the deal
          </Button>
          <Button onClick={cancel} loading={busy === "cancel"} variant="danger">
            Cancel deal
          </Button>
        </div>
      </Dialog>
      <ReportDialog
        open={reporting}
        onClose={() => setReporting(false)}
        targetType="user"
        targetId={other.uid}
        targetLabel={other.displayName}
        initialReason={status === "accepted" ? "no_show" : undefined}
      />
    </div>
  );
}

function Step({ title, body, aside, children }: { title: string; body: string; aside?: string | null; children?: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-(--radius-panel) bg-white p-5 ring-1 ring-line sm:p-6">
      <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="font-display text-[1.4rem] leading-tight text-ink-violet">{title}</h2>
          {aside && (
            <span className="flex items-center gap-1 text-[13px] font-semibold text-[#8a4b00]">
              <Icon name="clock" className="size-4" />
              {aside}
            </span>
          )}
        </div>
        <p className="max-w-[56ch] text-[15px] leading-relaxed text-muted">{body}</p>
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </section>
  );
}

/** The owner asks for a different item from the requester's live listings. */
function CounterDialog({ deal, me, open, onClose }: { deal: Deal; me: UserProfile; open: boolean; onClose: () => void }) {
  const theirListings = useMemberListings(open ? deal.requesterId : null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const options = (theirListings ?? []).filter((item) => item.status === "active" && item.id !== deal.offered?.id);
  const requesterName = deal.people[deal.requesterId]?.displayName ?? "them";

  async function send() {
    const wanted = options.find((item) => item.id === chosen);
    if (!wanted) return;
    setSending(true);
    setError(null);
    try {
      await counterDeal(deal, me, wanted as Listing, note);
      onClose();
    } catch (cause) {
      console.error("Counter failed", cause);
      setError("The counter offer wasn't sent. Try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <Dialog open={open} onClose={onClose} title="Ask for something else">
      <p className="text-[15px] text-muted">Pick another of {requesterName}&apos;s live listings you&apos;d rather have.</p>
      {theirListings === undefined ? (
        <PageLoader />
      ) : options.length === 0 ? (
        <p className="rounded-xl bg-line/50 px-4 py-3 text-sm text-muted">{requesterName} has nothing else listed right now.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {options.map((item) => (
            <label
              key={item.id}
              className={clsx(
                "flex cursor-pointer flex-col overflow-hidden rounded-xl bg-white ring-inset",
                chosen === item.id ? "ring-2 ring-violet" : "ring-1 ring-line hover:ring-lilac",
              )}
            >
              <input type="radio" name="counter" checked={chosen === item.id} onChange={() => setChosen(item.id)} className="sr-only" />
              <ListingPhoto src={item.photos[0] ?? null} alt="" width={150} ratio={1} className="w-full" />
              <span className="truncate px-2.5 py-2 text-[13px] font-semibold text-ink">{item.title}</span>
            </label>
          ))}
        </div>
      )}
      <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
        Note (optional)
        <textarea
          rows={2}
          maxLength={300}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          className="rounded-(--radius-field) bg-white px-4 py-3 text-[15px] font-normal ring-1 ring-line ring-inset outline-none focus:ring-2 focus:ring-spark"
        />
      </label>
      <FormAlert message={error} />
      <Button onClick={send} disabled={!chosen} loading={sending} loadingLabel="Sending counter offer">
        Send counter offer
      </Button>
    </Dialog>
  );
}

function RateForm({ deal, me }: { deal: Deal; me: UserProfile }) {
  const other = otherParty(deal, me.uid);
  const [stars, setStars] = useState(0);
  const [review, setReview] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send() {
    setSending(true);
    setError(null);
    try {
      await submitRating(deal, me, stars, review);
    } catch (cause) {
      console.error("Rating failed", cause);
      setError("Your rating wasn't saved. Try again.");
      setSending(false);
    }
  }

  return (
    <section className="flex flex-col gap-4 rounded-(--radius-panel) bg-white p-5 ring-1 ring-line sm:p-6">
      <div className="flex flex-col gap-1.5">
        <h2 className="font-display text-[1.4rem] leading-tight text-ink-violet">How was {other.displayName}?</h2>
        <p className="text-[15px] text-muted">Your rating shows on their profile and helps others trade safely.</p>
      </div>
      <div role="radiogroup" aria-label="Stars" className="flex gap-1">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={stars === value}
            aria-label={`${value} star${value > 1 ? "s" : ""}`}
            onClick={() => setStars(value)}
            className={clsx(
              "grid size-11 place-items-center rounded-lg transition-colors hover:bg-mist",
              value <= stars ? "text-marigold [&_path]:fill-current" : "text-lilac",
            )}
          >
            <Icon name="star" className="size-8" />
          </button>
        ))}
      </div>
      <textarea
        rows={3}
        maxLength={300}
        value={review}
        onChange={(event) => setReview(event.target.value)}
        aria-label="Review (optional)"
        placeholder="Optional: on time, item as described, easy to deal with?"
        className="rounded-(--radius-field) bg-paper px-4 py-3 text-[15px] ring-1 ring-line ring-inset outline-none placeholder:text-muted/70 focus:ring-2 focus:ring-spark"
      />
      <FormAlert message={error} />
      <Button onClick={send} disabled={stars === 0} loading={sending} loadingLabel="Saving rating" className="sm:w-fit">
        Submit rating
      </Button>
    </section>
  );
}

/** Open from being picked until both confirm; after that it can only be read. */
function Chat({ deal, me, closed }: { deal: Deal; me: UserProfile; closed: boolean }) {
  const messages = useMessages(deal.id);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const other = otherParty(deal, me.uid);

  useEffect(() => {
    // Only the chat moves; scrolling to the message would drag the whole page down with it.
    const box = end.current?.parentElement;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages?.length]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const body = text.trim();
    if (!body) return;
    setSending(true);
    setError(null);
    try {
      await sendMessage(deal, me, body);
      setText("");
    } catch (cause) {
      console.error("Message failed", cause);
      setError("Not sent. Try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section aria-label={`Chat with ${other.displayName}`} className="flex h-[min(70dvh,620px)] flex-col overflow-hidden rounded-(--radius-panel) bg-white ring-1 ring-line">
      <header className="flex items-center gap-3 border-b border-line px-5 py-3.5">
        <Avatar name={other.displayName} src={other.photoUrl} size={34} />
        <span className="font-semibold text-ink">{other.displayName}</span>
      </header>
      {deal.kind === "swap" && deal.status === "accepted" && (
        <p className="border-b border-line bg-mist/50 px-5 py-2.5 text-[13px] text-ink">
          Not quite equal in value? Agree an add-on here before you meet.
        </p>
      )}
      <div className="flex flex-1 flex-col gap-2 overflow-y-auto px-4 py-4" aria-live="polite">
        {!messages ? (
          <PageLoader />
        ) : messages.length === 0 ? (
          <p className="m-auto max-w-[30ch] text-center text-sm text-muted">
            {closed ? "No messages." : "Say hello and suggest a time and a busy public place to meet."}
          </p>
        ) : (
          messages.map((message) => {
            const mine = message.senderId === me.uid;
            return (
              <div key={message.id} className={clsx("flex max-w-[80%] flex-col gap-0.5", mine ? "self-end items-end" : "self-start")}>
                <p
                  className={clsx(
                    "rounded-2xl px-4 py-2.5 text-base leading-snug whitespace-pre-wrap",
                    mine ? "rounded-br-sm bg-violet text-white" : "rounded-bl-sm bg-mist text-ink",
                  )}
                >
                  {message.text}
                </p>
                <span className="px-1 text-xs text-muted">{timeAgo(message.createdAt)}</span>
              </div>
            );
          })
        )}
        <div ref={end} />
      </div>
      {closed ? (
        <p className="border-t border-line bg-mist/50 px-5 py-4 text-center text-sm text-muted">
          You both confirmed, so this chat is closed. You can still read it.
        </p>
      ) : (
      <form onSubmit={send} className="flex items-end gap-2 border-t border-line p-3">
        <label className="flex-1">
          <span className="sr-only">Message</span>
          <textarea
            rows={1}
            maxLength={1000}
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
            placeholder="Write a message"
            className="max-h-32 min-h-11 w-full resize-none rounded-xl bg-paper px-4 py-2.5 text-[15px] ring-1 ring-line ring-inset outline-none focus:ring-2 focus:ring-spark"
          />
        </label>
        <Button type="submit" size="sm" loading={sending} loadingLabel="Sending" disabled={!text.trim()} aria-label="Send message" className="!h-11 !w-11 !px-0">
          <Icon name="send" className="size-[18px]" />
        </Button>
      </form>
      )}
      {error && !closed && <p className="px-4 pb-3 text-[13px] text-danger">{error}</p>}
    </section>
  );
}
