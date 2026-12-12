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
  markDealDone,
  otherParty,
  recordExpiry,
  sendMessage,
} from "@/lib/firebase/deals";
import { submitRating } from "@/lib/firebase/ratings";
import { dealStatusLabel, formatPrice, timeAgo, timeLeft } from "@/lib/market/format";
import { useDeals } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import type { Deal, Listing, ListingSnapshot } from "@/types/market";
import type { UserProfile } from "@/types/user";
import { STATUS_TONE } from "./deals-view";
import { Dialog } from "./dialog";
import { useDeal, useMemberListings, useMessages, useNow } from "./hooks";
import { ListingPhoto } from "./listing-photo";
import { BackLink, EmptyState, PageLoader } from "./page-bits";
import { ReportDialog } from "./report-dialog";
import { StatusPill } from "./status-pill";

const DISPUTE_DAYS = 7;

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
      <BackLink href="/deals" label="All deals" />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
        <div className="surface rounded-[18px] p-5 ring-1 ring-white sm:p-7 flex flex-col gap-7 self-start">
          <div className="flex flex-wrap items-center gap-3">
            <StatusPill tone={STATUS_TONE[status]}>{dealStatusLabel(status, deal.kind, deal.ownerId === profile.uid)}</StatusPill>
            <span className="text-sm text-muted">{deal.kind === "swap" ? "Swap" : "Purchase"}, started {timeAgo(deal.createdAt)}</span>
          </div>

          <Items deal={deal} uid={profile.uid} />

          <Link
            href={`/members/${other.uid}`}
            className="-m-2 flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-mist/50"
          >
            <Avatar name={other.displayName} src={other.photoUrl} size={44} />
            <span className="flex flex-col">
              <span className="font-semibold text-ink">{other.displayName}</span>
              <span className="text-[13px] text-muted">See profile and reviews</span>
            </span>
            <Icon name="chevronRight" className="ml-auto text-muted" />
          </Link>

          {deal.note && (
            <blockquote className="rounded-xl bg-mist/60 px-4 py-3 text-[15px] text-ink/85">
              <span className="mb-1 block text-[13px] text-muted">
                Note from {deal.requesterId === profile.uid ? "you" : deal.people[deal.requesterId]?.displayName}
              </span>
              {deal.note}
            </blockquote>
          )}

          <NextStep deal={deal} me={profile} />
        </div>

        <div className="flex flex-col gap-4 lg:sticky lg:top-28 lg:self-start">
          {chatOpen ? (
            <Chat deal={deal} me={profile} />
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-(--radius-panel) border-2 border-dashed border-lilac/70 px-6 py-12 text-center">
              <Icon name="chat" className="size-8 text-lilac" />
              <p className="max-w-[34ch] text-[15px] text-muted">
                {status === "pending" || status === "countered"
                  ? "The chat opens once the deal is accepted. Then you can agree on a time and place."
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
    <Link href={`/listings/${item.id}`} className="group flex min-w-0 flex-1 flex-col gap-2">
      <span className="overflow-hidden rounded-[12px]">
        <ListingPhoto
          src={item.photo}
          alt={item.title}
          width={260}
          ratio={1}
          className="w-full transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </span>
      <span className="text-[13px] text-muted">{label}</span>
      <span className="-mt-1.5 truncate font-semibold text-ink">{item.title}</span>
    </Link>
  );
}

function Items({ deal, uid }: { deal: Deal; uid: string }) {
  const iOwnTarget = deal.ownerId === uid;
  const ownerName = deal.people[deal.ownerId]?.displayName ?? "Owner";
  const requesterName = deal.people[deal.requesterId]?.displayName ?? "Member";

  if (deal.kind === "buy") {
    return (
      <div className="flex items-center gap-5">
        <div className="w-1/2">
          <ItemTile item={deal.listing} label={iOwnTarget ? "Your item" : `${ownerName}'s item`} />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[13px] text-muted">Price, paid at the meet-up</span>
          <span className="text-3xl font-semibold text-ink-violet tabular-nums">{formatPrice(deal.price)}</span>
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
    <div className="flex items-center gap-3 sm:gap-5">
      <ItemTile item={deal.listing} label={iOwnTarget ? "You give" : `${ownerName} gives`} />
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-violet text-white shadow-press">
        <Icon name="swap" />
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
  const [reporting, setReporting] = useState(false);
  const myDeals = useDeals();
  const now = useNow();

  const status = effectiveStatus(deal, now);
  const other = otherParty(deal, me.uid);
  const iOwn = deal.ownerId === me.uid;
  const left = timeLeft(deal.expiresAt, now);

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
      "It couldn't be accepted. One of the items may already be reserved in another deal.",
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
  const done = () => run("done", () => markDealDone(deal, me), "That didn't save. Try again.");

  let panel: React.ReactNode = null;

  if (status === "pending" && iOwn) {
    panel = (
      <Step
        title={deal.kind === "swap" ? "Do you want this swap?" : "Confirm the sale?"}
        body={
          deal.kind === "swap"
            ? `Accept to reserve both items and open the chat, or ask ${other.displayName} for something else of theirs.`
            : `Confirm to reserve the item for ${other.displayName} and open the chat. They pay ${formatPrice(deal.price)} when you meet.`
        }
        aside={left && `${left} to reply`}
      >
        <Button onClick={accept} loading={busy === "accept"} disabled={busy !== null}>
          {deal.kind === "swap" ? "Accept swap" : "Confirm sale"}
        </Button>
        {deal.kind === "swap" && (
          <Button variant="secondary" onClick={() => setCountering(true)} disabled={busy !== null}>
            Ask for something else
          </Button>
        )}
        <Button variant="ghost" onClick={decline} loading={busy === "decline"} disabled={busy !== null}>
          {deal.kind === "swap" ? "Decline" : "Reject"}
        </Button>
      </Step>
    );
  } else if (status === "pending") {
    panel = (
      <Step
        title={`Waiting for ${other.displayName}`}
        body={`They can ${deal.kind === "swap" ? "accept, decline or suggest a different item" : "confirm or reject"}. You'll get an alert either way.`}
        aside={left && `${left} to reply`}
      >
        <Button variant="secondary" onClick={cancel} loading={busy === "cancel"} disabled={busy !== null}>
          Withdraw {deal.kind === "swap" ? "offer" : "request"}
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
        title={iDone ? `Waiting for ${other.displayName} to confirm` : "Meet up, then mark it done"}
        body={
          iDone
            ? "Once they mark it done too, the deal completes and you can rate each other."
            : theyDone
              ? `${other.displayName} has marked it done. Confirm once you have ${deal.kind === "swap" ? "swapped" : "handed over and been paid"}.`
              : "Agree a time and a busy public place in the chat. Check the item before you hand anything over."
        }
      >
        {stalled && (
          <p className="w-full rounded-xl bg-marigold/15 px-4 py-3 text-sm text-[#7a4f00]">
            {other.displayName} marked this done over a week ago. Confirm it, or tell us if something went wrong.
          </p>
        )}
        {otherStalled && (
          <p className="w-full rounded-xl bg-marigold/15 px-4 py-3 text-sm text-[#7a4f00]">
            It&apos;s been over a week. If the meet-up didn&apos;t happen, report it so the team can help.
          </p>
        )}
        {!iDone && (
          <Button onClick={done} loading={busy === "done"} disabled={busy !== null} leading={<Icon name="check" className="size-[18px]" />}>
            Mark as done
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
        title={deal.kind === "swap" ? "Swapped" : "Sold"}
        body={`Thanks for rating ${other.displayName}. This deal now counts on both your profiles.`}
      />
    ) : (
      <RateForm deal={deal} me={me} />
    );
  } else {
    const messages: Record<string, string> = {
      declined: iOwn ? "You declined this." : `${other.displayName} declined. Your item is still listed.`,
      expired: "No reply in 48 hours, so this expired. Both items stay listed.",
      cancelled:
        deal.cancelledBy === "zwyp"
          ? "Zwyp closed this because an item in it is no longer listed. Your own items stay listed."
          : deal.cancelledBy === me.uid
            ? "You called this off."
            : `${other.displayName} called this off. Your items are back on Browse.`,
    };
    panel = <Step title={dealStatusLabel(status, deal.kind)} body={messages[status] ?? ""} />;
  }

  return (
    <div className="flex flex-col gap-4">
      {panel}
      <FormAlert message={error} />
      <button
        type="button"
        onClick={() => setReporting(true)}
        className="flex w-fit items-center gap-1.5 text-sm text-muted hover:text-danger"
      >
        <Icon name="flag" className="size-4" />
        Report {other.displayName}
      </button>

      <CounterDialog deal={deal} me={me} open={countering} onClose={() => setCountering(false)} />
      <Dialog open={confirmCancel} onClose={() => setConfirmCancel(false)} title="Cancel this deal?">
        <p className="text-[15px] leading-relaxed text-ink/85">
          The items go back in the feed and {other.displayName} gets an alert.
        </p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setConfirmCancel(false)}>
            Keep the deal
          </Button>
          <Button onClick={cancel} loading={busy === "cancel"} className="!bg-danger hover:!bg-danger/90">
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
            <span className="flex items-center gap-1 text-[13px] font-semibold text-[#8a5a00]">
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

function Chat({ deal, me }: { deal: Deal; me: UserProfile }) {
  const messages = useMessages(deal.id);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const other = otherParty(deal, me.uid);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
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
      <div className="flex flex-1 flex-col gap-2 overflow-y-auto px-4 py-4" aria-live="polite">
        {!messages ? (
          <PageLoader />
        ) : messages.length === 0 ? (
          <p className="m-auto max-w-[30ch] text-center text-sm text-muted">
            Say hello and suggest a time and a busy public place to meet.
          </p>
        ) : (
          messages.map((message) => {
            const mine = message.senderId === me.uid;
            return (
              <div key={message.id} className={clsx("flex max-w-[80%] flex-col gap-0.5", mine ? "self-end items-end" : "self-start")}>
                <p
                  className={clsx(
                    "rounded-[12px] px-3.5 py-2 text-[15px] leading-snug whitespace-pre-wrap",
                    mine ? "rounded-br-md bg-violet text-white" : "rounded-bl-md bg-mist text-ink",
                  )}
                >
                  {message.text}
                </p>
                <span className="px-1 text-[11px] text-muted">{timeAgo(message.createdAt)}</span>
              </div>
            );
          })
        )}
        <div ref={end} />
      </div>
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
      {error && <p className="px-4 pb-3 text-[13px] text-danger">{error}</p>}
    </section>
  );
}
