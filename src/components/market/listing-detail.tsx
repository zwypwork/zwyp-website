"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { use, useEffect, useState, ViewTransition } from "react";
import { Icon } from "@/components/icons/icon";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { buttonStyles } from "@/components/ui/button-styles";
import { categoryLabel } from "@/lib/data/categories";
import { sizedPhoto } from "@/lib/media/photos";
import { formatLocation } from "@/lib/data/locations";
import { recordView } from "@/lib/firebase/activity";
import { effectiveStatus, OPEN_STATUSES, openOffersFor, removeListingAndCloseOffers } from "@/lib/firebase/deals";
import { setListingStatus } from "@/lib/firebase/listings";
import { conditionLabel, countOf, dealStatusLabel, isLive, LISTING_STATUS_LABEL, midSentence, needsNewType, timeAgo, TYPE_LABEL } from "@/lib/market/format";
import { useBlocked, useDeals } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import type { Listing } from "@/types/market";
import { Dialog } from "./dialog";
import { DealRow } from "./deals-view";
import { FeatureButton } from "./feature-button";
import { useListing, useNow } from "./hooks";
import { ListingPhoto } from "./listing-photo";
import { NewTypeNotice } from "./new-type-notice";
import { BackLink, EmptyState } from "./page-bits";
import { ReportDialog } from "./report-dialog";
import { ResponseForm } from "./response-form";
import { SaveButton } from "./save-button";
import { StatusPill } from "./status-pill";

export function ListingDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const listing = useListing(id);
  const profile = useProfile();
  const views = useCountedView(listing, profile?.uid);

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
      <BackLink href={mine ? "/profile" : "/feed"} label={mine ? "My listings" : "Browse"} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12">
        <Gallery listing={listing} />
        <div className="surface flex flex-col gap-7 self-start rounded-(--radius-panel) p-5 sm:p-8">
          <Summary listing={listing} views={mine ? null : views} />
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

/** Counts this visit once, and gives the up-to-date total. */
function useCountedView(listing: Listing | null | undefined, uid: string | undefined) {
  const [counted, setCounted] = useState<{ id: string; views: number } | null>(null);
  const id = listing && uid && listing.status === "active" && listing.ownerId !== uid ? listing.id : null;
  useEffect(() => {
    if (!id) return;
    let active = true;
    recordView(id).then(
      ({ views }) => active && setCounted({ id, views }),
      (error) => console.warn("View not counted", error),
    );
    return () => {
      active = false;
    };
  }, [id]);
  return Math.max(listing?.views ?? 0, counted && counted.id === listing?.id ? counted.views : 0);
}

/**
 * Photos shown whole (never cropped) over a blurred copy of themselves, with
 * arrows, swipe and keyboard to move between them.
 */
function DetailSkeleton() {
  return (
    <div aria-busy aria-label="Loading listing" className="grid grid-cols-1 gap-6 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12">
      <div className="relative pt-9">
        <Rope />
        <div className="skeleton aspect-square rounded-b-(--radius-panel) [clip-path:polygon(0_44px,44px_0,calc(100%-44px)_0,100%_44px,100%_100%,0_100%)]" />
      </div>
      <div className="flex flex-col gap-4">
        <div className="skeleton h-12 w-3/4 rounded-xl" />
        <div className="skeleton h-28 rounded-2xl" />
        <div className="skeleton h-40 rounded-2xl" />
      </div>
    </div>
  );
}

/** The rope and cord an item's big tag hangs from. */
export function Rope() {
  return (
    <>
      <svg aria-hidden viewBox="0 0 400 24" preserveAspectRatio="none" className="absolute -inset-x-4 top-0 h-6 w-[calc(100%+2rem)] text-lilac">
        <path d="M0 2Q200 26 400 2" fill="none" stroke="currentColor" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </svg>
      <svg aria-hidden viewBox="0 0 14 38" className="absolute top-2.5 left-1/2 z-[2] -ml-3 h-12 w-6">
        <path d="M7 1C2 12 3 26 7 36 11 26 12 12 7 1Z" fill="none" stroke="var(--color-ink-violet)" strokeWidth="1.5" />
      </svg>
      <span aria-hidden className="absolute top-11 left-1/2 z-[1] -ml-3 size-6 rounded-full border-[5px] border-white bg-ink-violet" />
    </>
  );
}

function Gallery({ listing }: { listing: Listing }) {
  const [index, setIndex] = useState(0);
  const [touchX, setTouchX] = useState<number | null>(null);
  const count = listing.photos.length;
  const photo = listing.photos[index] ?? listing.photos[0] ?? null;
  const go = (step: number) => setIndex((value) => (value + step + count) % count);

  return (
    <div className="relative flex flex-col gap-3 pt-9 lg:sticky lg:top-20 lg:self-start">
      <Rope />
      <ViewTransition name={`item-${listing.id}`} share="morph" default="none">
      <div
        className="group relative aspect-square overflow-hidden rounded-b-(--radius-panel) bg-mist [clip-path:polygon(0_44px,44px_0,calc(100%-44px)_0,100%_44px,100%_100%,0_100%)]"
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
              className="chip absolute top-1/2 left-3 grid size-11 -translate-y-1/2 place-items-center rounded-full text-ink-violet transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            >
              <Icon name="chevronLeft" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => go(1)}
              className="chip absolute top-1/2 right-3 grid size-11 -translate-y-1/2 place-items-center rounded-full text-ink-violet transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            >
              <Icon name="chevronRight" />
            </button>
            <span className="chip absolute bottom-3 left-1/2 -translate-x-1/2 rounded-md px-2.5 py-1 text-[13px] font-bold text-ink-violet tabular-nums">
              {index + 1} / {count}
            </span>
          </>
        )}
      </div>
      </ViewTransition>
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

function Summary({ listing, views }: { listing: Listing; views: number | null }) {
  return (
    <div className="flex flex-col gap-5">
      {listing.status !== "active" && (
        <StatusPill tone={listing.status === "reserved" ? "marigold" : "muted"} className="w-fit">
          {LISTING_STATUS_LABEL[listing.status]}
        </StatusPill>
      )}
      <h1 className="font-display text-[clamp(1.95rem,4.6vw,3.1rem)] leading-[1.04] tracking-[-0.01em] text-balance break-words text-ink-violet">{listing.title}</h1>

      {listing.type && (
        <div className={clsx("rounded-2xl p-5", `band-${listing.type}`)}>
          <p className="flex items-center gap-2 text-[15px] font-semibold opacity-90">
            <Icon name={listing.type === "give" ? "gift" : "swap"} strokeWidth={2.2} />
            {TYPE_LABEL[listing.type]}
          </p>
          <p className="mt-1.5 font-display text-[1.35rem] leading-[1.15] break-words sm:text-[1.6rem]">
            {listing.type === "give" ? "Free to the person the owner picks" : listing.wantInReturn ? `Would like ${midSentence(listing.wantInReturn)}` : "Open to offers"}
          </p>
        </div>
      )}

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
        {views !== null && views > 0 && (
          <div>
            <dt className="text-[13px] text-muted">Interest</dt>
            <dd className="font-medium text-ink">{countOf(views, "view")}</dd>
          </div>
        )}
      </dl>
    </div>
  );
}

/** What another member can do: respond to the item, or report it. */
function VisitorPanel({ listing }: { listing: Listing }) {
  const profile = useProfile()!;
  const blocked = useBlocked();
  const deals = useDeals();
  const now = useNow();
  const [reporting, setReporting] = useState(false);

  const openDeal = deals?.find(
    (deal) =>
      deal.requesterId === profile.uid && deal.listing.id === listing.id && OPEN_STATUSES.includes(effectiveStatus(deal, now)),
  );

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

      {isLive(listing) && !blocked.has(listing.ownerId) && <SaveButton listingId={listing.id} className="w-fit" />}

      {blocked.has(listing.ownerId) ? (
        <p className="rounded-(--radius-field) bg-line/50 px-4 py-3 text-sm text-muted">
          You&apos;ve blocked this member. Unblock them from their profile to trade.
        </p>
      ) : openDeal ? (
        <Link href={`/deals/${openDeal.id}`} className={buttonStyles("secondary", "md", true)}>
          {openDeal.status === "accepted" ? "You were picked. Open the chat" : `See your response (${dealStatusLabel(effectiveStatus(openDeal, now), openDeal.kind).toLowerCase()})`}
          <Icon name="chevronRight" className="size-[18px]" />
        </Link>
      ) : isLive(listing) ? (
        // Wait for the member's own deals, so the form never flashes up for someone who already responded.
        deals && <ResponseForm listing={listing} type={listing.type!} />
      ) : (
        <p className="rounded-(--radius-field) bg-line/50 px-4 py-3 text-sm text-muted">
          {listing.status === "reserved"
            ? "Reserved for someone else right now. It comes back if their deal falls through."
            : listing.status === "active"
              ? "The owner is choosing how to pass this on. Check back soon."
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

  const now = useNow();
  const responses = (deals ?? []).filter((deal) => deal.listing.id === listing.id);
  const waiting = responses.filter((deal) => ["pending", "countered"].includes(effectiveStatus(deal, now)));
  // Deals where this item is what the member gives for someone else's.
  const offeredIn = (deals ?? []).filter(
    (deal) => deal.offered?.id === listing.id && OPEN_STATUSES.includes(effectiveStatus(deal, now)),
  );
  const chooseAgain = needsNewType(listing);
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
        {isLive(listing) && (
          <Button variant="secondary" size="sm" loading={busy === "paused"} onClick={() => change("paused")} leading={<Icon name="pause" className="size-[18px]" />}>
            Pause
          </Button>
        )}
        {(listing.status === "paused" || listing.status === "draft") && !chooseAgain && (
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
      {listing.status !== "draft" && (
        <Link
          href={`/listings/${listing.id}/stats`}
          className="row-card text-[15px] font-semibold text-ink"
        >
          <Icon name="chart" className="text-violet" />
          {listing.views > 0 ? `${countOf(listing.views, "view")} so far` : "Views and saves"}
          <Icon name="chevronRight" className="ml-auto text-muted" />
        </Link>
      )}
      {isLive(listing) && (
        <div>
          <FeatureButton listing={listing} now={now} />
        </div>
      )}
      {chooseAgain && <NewTypeNotice listings={[listing]} />}
      {listing.status === "paused" && !chooseAgain && <p className="text-sm text-muted">Paused listings are hidden from the feed.</p>}
      {listing.status === "reserved" && (
        <p className="text-sm text-muted">
          This item is reserved in a deal. To delete it, cancel the deal first.
        </p>
      )}
      {error && <p className="text-sm text-danger">{error}</p>}

      {(responses.length > 0 || isLive(listing)) && (
        <section aria-labelledby="deals-heading" className="flex flex-col gap-3">
          <h2 id="deals-heading" className="font-semibold text-ink">
            Responses
          </h2>
          {responses.length === 0 ? (
            <p className="text-[15px] text-muted">None yet. You&apos;ll get an alert when someone writes to you.</p>
          ) : (
            <Link
              href={`/listings/${listing.id}/responses`}
              className="row-card"
            >
              <span className="flex shrink-0 -space-x-3">
                {(waiting.length ? waiting : responses).slice(0, 3).map((deal) => (
                  <Avatar
                    key={deal.id}
                    name={deal.people[deal.requesterId]?.displayName ?? "Member"}
                    src={deal.people[deal.requesterId]?.photoUrl}
                    size={40}
                    className="ring-3 ring-white"
                  />
                ))}
              </span>
              <span className="min-w-0 flex-1 text-[15px] font-semibold text-ink">
                {listing.status === "reserved"
                  ? "See who you picked"
                  : waiting.length === 0
                    ? "See past responses"
                    : waiting.length === 1
                      ? "1 person is waiting for your answer"
                      : `${waiting.length} people are waiting. Pick one`}
              </span>
              <Icon name="chevronRight" className="text-muted" />
            </Link>
          )}
        </section>
      )}

      {offeredIn.length > 0 && profile && (
        <section aria-labelledby="offered-heading" className="flex flex-col gap-3">
          <h2 id="offered-heading" className="font-semibold text-ink">
            Where you&apos;ve offered it
          </h2>
          <ul className="flex flex-col gap-2">
            {offeredIn.map((deal) => (
              <li key={deal.id}>
                <DealRow deal={deal} uid={profile.uid} now={now} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <Dialog open={confirmRemove} onClose={() => setConfirmRemove(false)} title="Delete this listing?">
        <p className="text-[15px] leading-relaxed text-ink/85">
          It disappears from the feed and your profile. Responses you&apos;ve already answered stay in your deals.
        </p>
        {openOffers.length > 0 && (
          <p className="text-[15px] leading-relaxed text-ink/85">
            {openOffers.length === 1
              ? "1 open response involves this item. It will be closed and the other person told."
              : `${openOffers.length} open responses involve this item. They will be closed and the other people told.`}
          </p>
        )}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setConfirmRemove(false)}>
            Keep it
          </Button>
          <Button loading={busy === "removed"} onClick={() => change("removed")} variant="danger">
            Delete listing
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
