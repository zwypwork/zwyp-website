"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { buttonStyles } from "@/components/ui/button-styles";
import { categoryLabel } from "@/lib/data/categories";
import { formatLocation } from "@/lib/data/locations";
import { effectiveStatus, findMyOpenDeal } from "@/lib/firebase/deals";
import { setListingStatus } from "@/lib/firebase/listings";
import { conditionLabel, dealStatusLabel, formatPrice, LISTING_STATUS_LABEL, timeAgo } from "@/lib/market/format";
import { useBlocked, useDeals } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import type { Deal, Listing } from "@/types/market";
import { Dialog } from "./dialog";
import { useListing } from "./hooks";
import { ListingPhoto } from "./listing-photo";
import { BackLink, EmptyState, PageLoader } from "./page-bits";
import { ReportDialog } from "./report-dialog";
import { StatusPill } from "./status-pill";

export function ListingDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const listing = useListing(id);
  const profile = useProfile();

  if (listing === undefined || !profile) return <PageLoader />;
  if (!listing || (listing.status === "removed" && listing.ownerId !== profile.uid)) {
    return (
      <>
        <BackLink href="/dashboard" label="Back to home" />
        <EmptyState title="This listing isn't available" body="The owner may have removed it." />
      </>
    );
  }

  const mine = listing.ownerId === profile.uid;

  return (
    <>
      <BackLink href={mine ? "/profile" : "/feed"} label={mine ? "My listings" : "Back to home"} />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
        <Gallery listing={listing} />
        <div className="flex flex-col gap-7">
          <Summary listing={listing} />
          {mine ? <OwnerPanel listing={listing} /> : <VisitorPanel listing={listing} />}
          {listing.description && (
            <section aria-labelledby="details-heading" className="flex flex-col gap-2">
              <h2 id="details-heading" className="font-semibold text-ink">
                Details
              </h2>
              <p className="max-w-[60ch] text-[15px] leading-relaxed whitespace-pre-line text-ink/85">{listing.description}</p>
            </section>
          )}
        </div>
      </div>
    </>
  );
}

function Gallery({ listing }: { listing: Listing }) {
  const [index, setIndex] = useState(0);
  const photo = listing.photos[index] ?? listing.photos[0] ?? null;

  return (
    <div className="flex flex-col gap-3 lg:sticky lg:top-28 lg:self-start">
      <div className="overflow-hidden rounded-[26px]">
        <ListingPhoto src={photo} alt={listing.title} width={620} ratio={1} priority className="w-full" />
      </div>
      {listing.photos.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto scrollbar-none">
          {listing.photos.map((url, photoIndex) => (
            <li key={url}>
              <button
                type="button"
                onClick={() => setIndex(photoIndex)}
                aria-label={`Show photo ${photoIndex + 1}`}
                aria-current={photoIndex === index}
                className={clsx(
                  "block overflow-hidden rounded-xl ring-offset-2 transition",
                  photoIndex === index ? "ring-2 ring-violet" : "opacity-75 hover:opacity-100",
                )}
              >
                <ListingPhoto src={url} alt="" width={72} ratio={1} className="size-18" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Summary({ listing }: { listing: Listing }) {
  const price = formatPrice(listing.price);

  return (
    <div className="flex flex-col gap-5">
      {listing.status !== "active" && (
        <StatusPill tone={listing.status === "reserved" ? "marigold" : "muted"} className="w-fit">
          {LISTING_STATUS_LABEL[listing.status]}
        </StatusPill>
      )}
      <h1 className="font-display text-[2.2rem] leading-[1.08] text-ink-violet text-balance sm:text-[2.6rem]">{listing.title}</h1>

      <div className="flex flex-col gap-3 rounded-(--radius-panel) bg-white p-5 ring-1 ring-line">
        {listing.type !== "sell" && (
          <div className="flex items-start gap-3">
            <Icon name="swap" className="mt-0.5 text-violet" />
            <div>
              <p className="text-[13px] text-muted">Would swap for</p>
              <p className="font-semibold text-ink">{listing.wantInReturn}</p>
            </div>
          </div>
        )}
        {price && (
          <div className="flex items-start gap-3">
            <Icon name="rupee" className="mt-0.5 text-violet" />
            <div>
              <p className="text-[13px] text-muted">{listing.type === "both" ? "Or buy it for" : "Price"}</p>
              <p className="text-lg font-semibold text-ink tabular-nums">{price}</p>
            </div>
          </div>
        )}
      </div>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-[15px]">
        <div>
          <dt className="text-[13px] text-muted">Condition</dt>
          <dd className="font-medium text-ink">{conditionLabel(listing.condition)}</dd>
        </div>
        <div>
          <dt className="text-[13px] text-muted">Category</dt>
          <dd className="font-medium text-ink">{categoryLabel(listing.categoryId)}</dd>
        </div>
        <div>
          <dt className="text-[13px] text-muted">Location</dt>
          <dd className="font-medium text-ink">{formatLocation(listing.location)}</dd>
        </div>
        <div>
          <dt className="text-[13px] text-muted">Listed</dt>
          <dd className="font-medium text-ink">{timeAgo(listing.createdAt)}</dd>
        </div>
      </dl>
    </div>
  );
}

/** What another member can do: offer a swap, buy, or report. */
function VisitorPanel({ listing }: { listing: Listing }) {
  const profile = useProfile()!;
  const blocked = useBlocked();
  const [openDeal, setOpenDeal] = useState<Deal | null | undefined>(undefined);
  const [reporting, setReporting] = useState(false);

  useEffect(() => {
    let active = true;
    findMyOpenDeal(listing.id, profile.uid)
      .then((deal) => active && setOpenDeal(deal))
      .catch(() => active && setOpenDeal(null));
    return () => {
      active = false;
    };
  }, [listing.id, profile.uid]);

  const price = formatPrice(listing.price);

  return (
    <div className="flex flex-col gap-5">
      <Link
        href={`/members/${listing.ownerId}`}
        className="flex items-center gap-3 rounded-2xl p-2 -m-2 transition-colors hover:bg-mist/50"
      >
        <Avatar name={listing.owner.displayName} src={listing.owner.photoUrl} size={48} />
        <span className="flex flex-col">
          <span className="font-semibold text-ink">{listing.owner.displayName}</span>
          <span className="text-[13px] text-muted">See profile and reviews</span>
        </span>
        <Icon name="chevronRight" className="ml-auto text-muted" />
      </Link>

      {blocked.has(listing.ownerId) ? (
        <p className="rounded-(--radius-field) bg-line/50 px-4 py-3 text-sm text-muted">
          You&apos;ve blocked this member. Unblock them from their profile to trade.
        </p>
      ) : openDeal ? (
        <Link href={`/deals/${openDeal.id}`} className={buttonStyles("secondary", "md", true)}>
          {openDeal.kind === "swap" ? "You made an offer" : "You asked to buy"} ({dealStatusLabel(effectiveStatus(openDeal), openDeal.kind)})
          <Icon name="chevronRight" className="size-[18px]" />
        </Link>
      ) : listing.status === "active" ? (
        <div className="flex flex-col gap-3 sm:flex-row">
          {listing.type !== "sell" && (
            <Link href={`/listings/${listing.id}/swap`} className={clsx(buttonStyles("primary", "md"), "flex-1")}>
              <Icon name="swap" className="size-[18px]" />
              Offer a swap
            </Link>
          )}
          {listing.type !== "swap" && (
            <Link
              href={`/listings/${listing.id}/buy`}
              className={clsx(buttonStyles(listing.type === "both" ? "secondary" : "primary", "md"), "flex-1")}
            >
              Buy now for {price}
            </Link>
          )}
        </div>
      ) : (
        <p className="rounded-(--radius-field) bg-line/50 px-4 py-3 text-sm text-muted">
          {listing.status === "reserved"
            ? "Reserved for someone else right now. It comes back if their deal falls through."
            : "This item isn't available any more."}
        </p>
      )}

      <button
        type="button"
        onClick={() => setReporting(true)}
        className="flex w-fit items-center gap-1.5 text-sm text-muted hover:text-danger"
      >
        <Icon name="flag" className="size-4" />
        Report this listing
      </button>
      <ReportDialog
        open={reporting}
        onClose={() => setReporting(false)}
        targetType="listing"
        targetId={listing.id}
        targetLabel={listing.title}
      />
    </div>
  );
}

/** What the owner can do: edit, pause, remove, and see deals for the item. */
function OwnerPanel({ listing }: { listing: Listing }) {
  const router = useRouter();
  const deals = useDeals();
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const related = (deals ?? []).filter((deal) => deal.listingIds.includes(listing.id) || deal.listing.id === listing.id);
  const editable = ["draft", "active", "paused"].includes(listing.status);

  async function change(status: "active" | "paused" | "removed") {
    setBusy(status);
    setError(null);
    try {
      await setListingStatus(listing.id, status);
      if (status === "removed") router.push("/profile");
    } catch (cause) {
      console.error("Status change failed", cause);
      setError("That didn't save. Try again.");
    } finally {
      setBusy(null);
      setConfirmRemove(false);
    }
  }

  if (listing.status === "removed") {
    return <p className="rounded-(--radius-field) bg-line/50 px-4 py-3 text-sm text-muted">You removed this listing.</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-3">
        <Link href={`/listings/${listing.id}/edit`} className={buttonStyles("secondary", "sm")}>
          <Icon name="pencil" className="size-[18px]" />
          Edit
        </Link>
        {listing.status === "active" && (
          <Button variant="secondary" size="sm" loading={busy === "paused"} onClick={() => change("paused")} leading={<Icon name="pause" className="size-[18px]" />}>
            Pause
          </Button>
        )}
        {(listing.status === "paused" || listing.status === "draft") && (
          <Button size="sm" loading={busy === "active"} onClick={() => change("active")} leading={<Icon name="play" className="size-[18px]" />}>
            {listing.status === "draft" ? "Publish" : "Resume"}
          </Button>
        )}
        {editable && (
          <Button variant="ghost" size="sm" onClick={() => setConfirmRemove(true)} className="!text-danger hover:!bg-danger/8" leading={<Icon name="trash" className="size-[18px]" />}>
            Delete
          </Button>
        )}
      </div>
      {listing.status === "paused" && <p className="text-sm text-muted">Paused listings are hidden from the feed.</p>}
      {error && <p className="text-sm text-danger">{error}</p>}

      <section aria-labelledby="deals-heading" className="flex flex-col gap-3">
        <h2 id="deals-heading" className="font-semibold text-ink">
          Offers and requests
        </h2>
        {related.length === 0 ? (
          <p className="text-[15px] text-muted">None yet. You&apos;ll get an alert when someone makes an offer.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {related.map((deal) => (
              <li key={deal.id}>
                <Link href={`/deals/${deal.id}`} className="flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-line hover:ring-lilac">
                  <Avatar
                    name={deal.people[deal.requesterId]?.displayName ?? "Member"}
                    src={deal.people[deal.requesterId]?.photoUrl}
                    size={40}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">
                      {deal.people[deal.requesterId]?.displayName}
                    </span>
                    <span className="block truncate text-[13px] text-muted">
                      {deal.kind === "swap" ? `Offers ${deal.offered?.title}` : `Wants to buy for ${formatPrice(deal.price)}`}
                    </span>
                  </span>
                  <StatusPill tone={effectiveStatus(deal) === "pending" ? "marigold" : "violet"}>
                    {dealStatusLabel(effectiveStatus(deal), deal.kind, true)}
                  </StatusPill>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Dialog open={confirmRemove} onClose={() => setConfirmRemove(false)} title="Delete this listing?">
        <p className="text-[15px] leading-relaxed text-ink/85">
          It disappears from the feed and your profile. Offers you&apos;ve already answered stay in your deals.
        </p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setConfirmRemove(false)}>
            Keep it
          </Button>
          <Button loading={busy === "removed"} onClick={() => change("removed")} className="!bg-danger hover:!bg-danger/90">
            Delete listing
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
