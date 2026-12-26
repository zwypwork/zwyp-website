"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { buttonStyles } from "@/components/ui/button-styles";
import { FormAlert } from "@/components/ui/form-alert";
import { REASON_MAX, REASON_MIN, respondToListing } from "@/lib/firebase/deals";
import { rememberReturnTo } from "@/lib/navigation/return-to";
import { useMyListings } from "@/stores/market-store";
import { useProfile, useSessionStatus } from "@/stores/session-store";
import type { Listing, ListingType } from "@/types/market";
import { ListingPhoto } from "./listing-photo";

/**
 * Answers a listing. A swap is an item in return and nothing to write; asking
 * for a give-away is a reason. "Either" lets the person responding choose.
 */
export function ResponseForm({ listing, type }: { listing: Listing; type: ListingType }) {
  const router = useRouter();
  const profile = useProfile();
  const status = useSessionStatus();
  const myListings = useMyListings();
  const reasonId = useId();
  const [reason, setReason] = useState("");
  const [offering, setOffering] = useState(false);
  const [chosen, setChosen] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ reason?: string; item?: string }>({});
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  if (status !== "ready" || !profile) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-2xl bg-mist/50 p-5">
        <p className="text-[15px] text-ink">
          Finish your profile first, so {listing.owner.displayName} knows who&apos;s asking.
        </p>
        <Link
          href="/onboarding"
          onClick={() => rememberReturnTo(`/listings/${listing.id}`)}
          className={buttonStyles("primary", "sm")}
        >
          Finish setting up
        </Link>
      </div>
    );
  }

  const options = (myListings ?? []).filter((item) => item.status === "active");
  const withItem = type === "swap" || (type === "either" && offering);
  // With a single live item there is nothing to choose, so it starts selected.
  const offered = withItem ? (options.find((item) => item.id === chosen) ?? (options.length === 1 ? options[0] : null)) : null;

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const found: typeof errors = {};
    if (!withItem && reason.trim().length < REASON_MIN) found.reason = "Write a little more, so they can choose fairly.";
    if (withItem && !offered) found.item = options.length ? "Pick the item you'd give." : "List an item first, then offer it here.";
    setErrors(found);
    setFailure(null);
    if (found.reason || found.item) return;

    setSending(true);
    try {
      router.push(`/deals/${await respondToListing({ target: listing, offered, reason, me: profile! })}`);
    } catch (cause) {
      console.error("Response failed", cause);
      setFailure("It wasn't sent. The item may have just been reserved, or your connection dropped. Try again.");
      setSending(false);
    }
  }

  return (
    <form noValidate onSubmit={send} className="flex flex-col gap-5 rounded-2xl bg-mist/50 p-5 ring-1 ring-line/70">
      {type === "either" && (
        <div role="radiogroup" aria-label="How would you like it?" className="grid grid-cols-2 gap-2.5">
          {[
            { swap: true, title: "Offer a swap", body: "Give an item of yours" },
            { swap: false, title: "Ask for it free", body: "Say why you need it" },
          ].map((way) => (
            <label key={way.title} className="choice !bg-white has-[:checked]:!bg-violet">
              <input
                type="radio"
                name="way"
                checked={offering === way.swap}
                onChange={() => {
                  setOffering(way.swap);
                  setErrors({});
                }}
                className="sr-only"
              />
              <span className="font-semibold text-ink">{way.title}</span>
              <span className="text-[13px] leading-snug text-muted">{way.body}</span>
            </label>
          ))}
        </div>
      )}

      {withItem && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-3 font-display text-[1.3rem] leading-tight text-ink-violet text-balance">What will you give in return?</legend>
          {!myListings ? (
            <p className="text-sm text-muted">Loading your items…</p>
          ) : options.length === 0 ? (
            <div className="flex flex-col items-start gap-3 rounded-xl bg-white p-4 ring-1 ring-line">
              <p className="text-sm text-muted">You have nothing live to offer. List the thing you&apos;d give, then come back.</p>
              <Link href="/listings/new" className={buttonStyles("secondary", "sm")}>
                <Icon name="plus" className="size-[18px]" />
                List an item
              </Link>
            </div>
          ) : (
            <div className="grid max-h-[26rem] grid-cols-2 gap-3 overflow-y-auto p-0.5 sm:grid-cols-3">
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
                    <input
                      type="radio"
                      name="offered"
                      checked={selected}
                      onChange={() => {
                        setChosen(item.id);
                        setErrors((current) => ({ ...current, item: undefined }));
                      }}
                      className="sr-only"
                    />
                    <ListingPhoto src={item.photos[0] ?? null} alt="" width={200} ratio={1} className="w-full" />
                    <span className="flex items-center gap-2 px-3 py-2.5">
                      <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{item.title}</span>
                      {selected && <Icon name="check" className="size-4 text-violet" strokeWidth={2.4} />}
                    </span>
                  </label>
                );
              })}
            </div>
          )}
          {errors.item && <p className="text-[13px] text-danger">{errors.item}</p>}
        </fieldset>
      )}

      {!withItem && (
        <div className="flex flex-col gap-2">
          <label htmlFor={reasonId} className="font-display text-[1.3rem] leading-tight text-ink-violet text-balance">
            Why should I give it to you?
          </label>
          <textarea
            id={reasonId}
            rows={3}
            maxLength={REASON_MAX}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="e.g. I need these for my online classes."
            aria-invalid={Boolean(errors.reason)}
            aria-describedby={errors.reason ? `${reasonId}-error` : undefined}
            className={clsx(
              "rounded-(--radius-field) bg-white px-4 py-3 text-[15px] text-ink ring-1 ring-inset outline-none placeholder:text-muted/70 focus:ring-2 focus:ring-spark",
              errors.reason ? "ring-danger/60" : "ring-line hover:ring-lilac",
            )}
          />
          {errors.reason && (
            <p id={`${reasonId}-error`} className="text-[13px] text-danger">
              {errors.reason}
            </p>
          )}
        </div>
      )}

      <FormAlert message={failure} />
      <div className="flex flex-col gap-3">
        <Button type="submit" loading={sending} loadingLabel="Sending" className="sm:w-fit sm:min-w-48">
          {withItem ? "Send offer" : "Send request"}
        </Button>
        <p className="text-[13px] leading-snug text-muted">
          {listing.owner.displayName} reads every response and picks one person. Yours stays open for 48 hours, and the chat
          opens if you&apos;re picked.
        </p>
      </div>
    </form>
  );
}
