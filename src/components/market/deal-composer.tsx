"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { buttonStyles } from "@/components/ui/button-styles";
import { FormAlert } from "@/components/ui/form-alert";
import { createDeal } from "@/lib/firebase/deals";
import { formatPrice } from "@/lib/market/format";
import { useMyListings } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import type { Listing } from "@/types/market";
import { useListing } from "./hooks";
import { ListingPhoto } from "./listing-photo";
import { BackLink, EmptyState, PageLoader, PageTitle } from "./page-bits";

type DealComposerProps = { params: Promise<{ id: string }>; kind: "swap" | "buy" };

/** "Offer a swap" and "Buy now" screens. */
export function DealComposer({ params, kind }: DealComposerProps) {
  const { id } = use(params);
  const listing = useListing(id);
  const profile = useProfile();

  if (listing === undefined || !profile) return <PageLoader />;

  const back = <BackLink href={`/listings/${id}`} label="Back to listing" />;
  const allowed = listing && (kind === "swap" ? listing.type !== "sell" : listing.type !== "swap");
  if (!listing || !allowed || listing.ownerId === profile.uid || listing.status !== "active") {
    return (
      <>
        {back}
        <EmptyState
          title={kind === "swap" ? "You can't offer a swap on this" : "You can't buy this"}
          body={
            listing?.ownerId === profile.uid
              ? "It's your own listing."
              : listing?.status === "active"
                ? `The owner isn't taking ${kind === "swap" ? "swaps" : "payment"} for it.`
                : "It's no longer available."
          }
        />
      </>
    );
  }

  return (
    <>
      {back}
      <PageTitle title={kind === "swap" ? "Offer a swap" : "Buy now"} />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-14">
        <TargetCard listing={listing} kind={kind} />
        {kind === "swap" ? <SwapForm listing={listing} /> : <BuyForm listing={listing} />}
      </div>
    </>
  );
}

function TargetCard({ listing, kind }: { listing: Listing; kind: "swap" | "buy" }) {
  return (
    <div className="surface rounded-[18px] p-5 ring-1 ring-white sm:p-7 flex flex-col gap-4 self-start lg:sticky lg:top-28">
      <div className="overflow-hidden rounded-[14px]">
        <ListingPhoto src={listing.photos[0] ?? null} alt={listing.title} width={340} ratio={4 / 3} className="w-full" />
      </div>
      <div>
        <p className="text-[13px] text-muted">{kind === "swap" ? "You want" : "You're buying"}</p>
        <p className="font-display text-[1.5rem] leading-tight text-ink-violet">{listing.title}</p>
        <p className="mt-1 text-sm text-muted">
          from {listing.owner.displayName}
          {kind === "swap" && listing.wantInReturn ? `, who wants ${listing.wantInReturn}` : ""}
        </p>
      </div>
    </div>
  );
}

function NoteField({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
      <span>
        Add a note <span className="font-normal text-muted">(optional)</span>
      </span>
      <textarea
        rows={3}
        maxLength={300}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="rounded-(--radius-field) bg-white px-4 py-3 text-[15px] font-normal ring-1 ring-line ring-inset outline-none placeholder:text-muted/70 hover:ring-lilac focus:ring-2 focus:ring-spark"
      />
    </label>
  );
}

function useSend(kind: "swap" | "buy", target: Listing) {
  const router = useRouter();
  const profile = useProfile()!;
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send(offered: Listing | null, note: string) {
    setSending(true);
    setError(null);
    try {
      const dealId = await createDeal({ kind, target, offered, note, me: profile });
      router.push(`/deals/${dealId}`);
    } catch (cause) {
      console.error("Deal failed", cause);
      setError("It wasn't sent. The item may have just been reserved, or your connection dropped. Try again.");
      setSending(false);
    }
  }

  return { send, sending, error };
}

function SwapForm({ listing }: { listing: Listing }) {
  const myListings = useMyListings();
  const [chosen, setChosen] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const { send, sending, error } = useSend("swap", listing);

  if (!myListings) return <PageLoader label="Loading your listings" />;
  const options = myListings.filter((item) => item.status === "active");

  if (options.length === 0) {
    return (
      <EmptyState
        title="List something to offer first"
        body="A swap trades one of your live listings for this one. Add the thing you'd give, then come back."
        action={
          <Link href="/listings/new" className={buttonStyles("primary", "sm")}>
            <Icon name="plus" className="size-[18px]" />
            List an item
          </Link>
        }
      />
    );
  }

  // With a single live item there is nothing to choose, so it starts selected.
  const offered = options.find((item) => item.id === chosen) ?? (options.length === 1 ? options[0] : null);

  return (
    <div className="surface rounded-[18px] p-5 ring-1 ring-white sm:p-7 flex flex-col gap-7 self-start">
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-sm font-medium text-ink">What will you give?</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {options.map((item) => {
            const selected = item.id === offered?.id;
            return (
              <label
                key={item.id}
                className={clsx(
                  "flex cursor-pointer flex-col overflow-hidden rounded-xl bg-white ring-inset transition-shadow has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-violet",
                  selected ? "ring-2 ring-violet" : "ring-1 ring-line hover:ring-lilac",
                )}
              >
                <input type="radio" name="offered" checked={selected} onChange={() => setChosen(item.id)} className="sr-only" />
                <ListingPhoto src={item.photos[0] ?? null} alt="" width={200} ratio={1} className="w-full" />
                <span className="flex items-center gap-2 px-3 py-2.5">
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{item.title}</span>
                  {selected && <Icon name="check" className="size-4 text-violet" strokeWidth={2.4} />}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <NoteField value={note} onChange={setNote} placeholder="e.g. Happy to meet near the metro this weekend." />

      <p className="flex items-start gap-2 text-sm text-muted">
        <Icon name="clock" className="mt-px size-4.5 text-violet" />
        {listing.owner.displayName} has 48 hours to accept, decline or ask for something else of yours.
      </p>
      <FormAlert message={error} />
      <Button onClick={() => send(offered, note)} disabled={!offered} loading={sending} loadingLabel="Sending offer" className="sm:w-fit sm:min-w-52">
        Send offer
      </Button>
    </div>
  );
}

function BuyForm({ listing }: { listing: Listing }) {
  const [note, setNote] = useState("");
  const { send, sending, error } = useSend("buy", listing);

  return (
    <div className="surface rounded-[18px] p-5 ring-1 ring-white sm:p-7 flex flex-col gap-7 self-start">
      <div className="flex items-baseline justify-between rounded-(--radius-panel) bg-white p-5 ring-1 ring-line">
        <span className="text-[15px] text-muted">Price</span>
        <span className="text-2xl font-semibold text-ink-violet tabular-nums">{formatPrice(listing.price)}</span>
      </div>

      <OptionGroup
        legend="How you'll get it"
        options={[
          { label: "Meet-up", hint: "Meet the seller in a public place and check the item first.", available: true },
          { label: "Delivery", hint: "Coming later.", available: false },
        ]}
      />
      <OptionGroup
        legend="How you'll pay"
        options={[
          { label: "Pay at the meet-up", hint: "Cash or UPI, once you've seen the item.", available: true },
          { label: "Pay in the app", hint: "Coming later.", available: false },
        ]}
      />

      <NoteField value={note} onChange={setNote} placeholder="e.g. Can you do Saturday morning?" />

      <p className="flex items-start gap-2 text-sm text-muted">
        <Icon name="clock" className="mt-px size-4.5 text-violet" />
        {listing.owner.displayName} has 48 hours to confirm. Nothing is paid until you meet.
      </p>
      <FormAlert message={error} />
      <Button onClick={() => send(null, note)} loading={sending} loadingLabel="Sending request" className="sm:w-fit sm:min-w-52">
        Send buy request
      </Button>
    </div>
  );
}

function OptionGroup({ legend, options }: { legend: string; options: { label: string; hint: string; available: boolean }[] }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium text-ink">{legend}</legend>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <div
            key={option.label}
            aria-disabled={!option.available || undefined}
            className={clsx(
              "flex items-start gap-3 rounded-xl px-4 py-3 ring-inset",
              option.available ? "bg-mist ring-2 ring-violet" : "bg-white text-muted ring-1 ring-line",
            )}
          >
            <span
              className={clsx(
                "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
                option.available ? "bg-violet text-white" : "ring-1 ring-line ring-inset",
              )}
            >
              {option.available && <Icon name="check" className="size-3.5" strokeWidth={2.6} />}
            </span>
            <span className="flex flex-col">
              <span className={clsx("text-sm font-semibold", option.available ? "text-ink-violet" : "text-muted")}>{option.label}</span>
              <span className="text-xs leading-snug">{option.hint}</span>
            </span>
          </div>
        ))}
      </div>
    </fieldset>
  );
}
