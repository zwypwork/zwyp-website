"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { use, useEffect, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { buttonStyles } from "@/components/ui/button-styles";
import { categoryLabel } from "@/lib/data/categories";
import { sizedPhoto } from "@/lib/media/photos";
import { formatLocation } from "@/lib/data/locations";
import { effectiveStatus, findMyOpenDeal, openOffersFor, removeListingAndCloseOffers } from "@/lib/firebase/deals";
import { setListingStatus } from "@/lib/firebase/listings";
import { conditionLabel, dealStatusLabel, formatPrice, LISTING_STATUS_LABEL, timeAgo } from "@/lib/market/format";
import { useBlocked, useDeals } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import type { Deal, Listing } from "@/types/market";
import { Dialog } from "./dialog";
import { useListing } from "./hooks";
import { ListingPhoto } from "./listing-photo";
import { BackLink, EmptyState } from "./page-bits";
import { ReportDialog } from "./report-dialog";
import { StatusPill } from "./status-pill";

export function ListingDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const listing = useListing(id);
  const profile = useProfile();

  if (listing === undefined || !profile) return <DetailSkeleton />;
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
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
        <Gallery listing={listing} />
        <div className="surface flex flex-col gap-7 self-start rounded-[20px] p-5 ring-1 ring-white sm:p-8">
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

/**
 * Photos shown whole (never cropped) over a blurred copy of themselves, with
 * arrows, swipe and keyboard to move between them.
 */
function DetailSkeleton() {
  return (
    <div aria-busy aria-label="Loading listing" className="grid grid-cols-1 gap-10 pt-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
      <div className="skeleton aspect-square rounded-[20px]" />
      <div className="flex flex-col gap-4">
        <div className="skeleton h-12 w-3/4 rounded-xl" />
        <div className="skeleton h-28 rounded-[16px]" />
        <div className="skeleton h-40 rounded-[16px]" />
      </div>
    </div>
  );
}

function Gallery({ listing }: { listing: Listing }) {
  const [index, setIndex] = useState(0);
  const [touchX, setTouchX] = useState<number | null>(null);
  const count = listing.photos.length;
  const photo = listing.photos[index] ?? listing.photos[0] ?? null;
  const go = (step: number) => setIndex((value) => (value + step + count) % count);

  return (
    <div className="flex flex-col gap-3 lg:sticky lg:top-28 lg:self-start">
      <div
        className="group relative aspect-square overflow-hidden rounded-[20px] bg-mist shadow-card ring-1 ring-white"
        onTouchStart={(event) => setTouchX(event.touches[0]?.clientX ?? null)}
        onTouchEnd={(event) => {
          const end = event.changedTouches[0]?.clientX;
          if (touchX !== null && end !== undefined && Math.abs(end - touchX) > 40 && count > 1) go(end < touchX ? 1 : -1);
          setTouchX(null);
        }}
        onKeyDown={(event) => {
          if (count < 2) return;
          if (event.key === "ArrowRight") go(1);
          if (event.key === "ArrowLeft") go(-1);
        }}
      >
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element -- tiny blurred backdrop from the photo CDN
          <img
            src={sizedPhoto(photo, 96, 96)}
            alt=""
            aria-hidden
            className="absolute inset-0 size-full scale-125 object-cover opacity-70 blur-2xl"
          />
        )}
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={photo ?? "none"}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <ListingPhoto src={photo} alt={listing.title} width={720} priority className="size-full !bg-transparent !object-contain" />
          </motion.div>
        </AnimatePresence>
        {count > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() => go(-1)}
              className="chip absolute top-1/2 left-3 grid size-11 -translate-y-1/2 place-items-center rounded-full text-ink-violet shadow-press transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            >
              <Icon name="chevronLeft" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => go(1)}
              className="chip absolute top-1/2 right-3 grid size-11 -translate-y-1/2 place-items-center rounded-full text-ink-violet shadow-press transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            >
              <Icon name="chevronRight" />
            </button>
            <span className="chip absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-xs font-bold text-ink-violet tabular-nums">
              {index + 1} / {count}
            </span>
          </>
        )}
      </div>
      {count > 1 && (
        <ul className="flex gap-2 overflow-x-auto p-1 scrollbar-none">
          {listing.photos.map((url, photoIndex) => (
            <li key={url}>
              <button
                type="button"
                onClick={() => setIndex(photoIndex)}
                aria-label={`Show photo ${photoIndex + 1}`}
                aria-current={photoIndex === index}
                className={clsx(
                  "block overflow-hidden rounded-xl ring-offset-2 ring-offset-paper transition",
                  photoIndex === index ? "ring-2 ring-violet" : "opacity-70 hover:opacity-100",
                )}
              >
                <ListingPhoto src={url} alt="" width={76} ratio={1} className="size-19" />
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

      <div className="flex flex-col gap-3 rounded-[14px] bg-mist/50 p-5 ring-1 ring-line/70">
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
        className="flex items-center gap-3 rounded-xl p-2 -m-2 transition-colors hover:bg-mist/50"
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
            <Link href={`/listings/${listing.id}/swap`} className={clsx(buttonStyles("primary", "md"), "sm:flex-1")}>
              <Icon name="swap" className="size-[18px]" />
              Offer a swap
            </Link>
          )}
          {listing.type !== "swap" && (
            <Link
              href={`/listings/${listing.id}/buy`}
              className={clsx(buttonStyles(listing.type === "both" ? "secondary" : "primary", "md"), "sm:flex-1")}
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
  const profile = useProfile();
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const related = (deals ?? []).filter((deal) => deal.listingIds.includes(listing.id) || deal.listing.id === listing.id);
  const editable = ["draft", "active", "paused"].includes(listing.status);
  const openOffers = openOffersFor(listing.id, deals ?? []);

  async function change(status: "active" | "paused" | "removed") {
    setBusy(status);
    setError(null);
    try {
      if (status === "removed" && profile) {
        await removeListingAndCloseOffers(listing, deals ?? [], profile);
        router.push("/profile");
      } else {
        await setListingStatus(listing.id, status);
      }
    } catch (cause) {
      console.error("Status change failed", cause);
      setError("That didn't save. Try again.");
    } finally {
      setBusy(null);
      setConfirmRemove(false);
    }
  }

  if (listing.status === "removed") {
    return <p className="rounded-(--radius-field) bg-line/50 px-4 py-3 text-sm text-muted">This listing was removed and isn&apos;t shown to anyone.</p>;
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
      {listing.status === "reserved" && (
        <p className="text-sm text-muted">
          This item is reserved in a deal. To delete it, cancel the deal first; the other person&apos;s item goes back on Browse.
        </p>
      )}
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
                <Link href={`/deals/${deal.id}`} className="flex items-center gap-3 rounded-xl bg-white p-3 ring-1 ring-line hover:ring-lilac">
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
        {openOffers.length > 0 && (
          <p className="text-[15px] leading-relaxed text-ink/85">
            {openOffers.length === 1
              ? "1 open offer involves this item. It will be closed and the other person told."
              : `${openOffers.length} open offers involve this item. They will be closed and the other people told.`}{" "}
            Their items stay listed.
          </p>
        )}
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
