"use client";

import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { categoryLabel } from "@/lib/data/categories";
import { formatLocation } from "@/lib/data/locations";
import { isLive } from "@/lib/market/format";
import { blockMember, unblockMember } from "@/lib/firebase/safety";
import { useBlocked } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import { useMemberListings, useMemberProfile, useRatings } from "./hooks";
import { ListingCard } from "./listing-card";
import { MemberStats } from "./member-stats";
import { BackLink, EmptyState, PageLoader } from "./page-bits";
import { ReportDialog } from "./report-dialog";
import { Reviews } from "./reviews";

/** Another member's public profile: listings, reviews, and report or block. */
export function MemberView({ params }: { params: Promise<{ uid: string }> }) {
  const { uid } = use(params);
  const router = useRouter();
  const me = useProfile();
  const member = useMemberProfile(uid);
  const listings = useMemberListings(uid);
  const ratings = useRatings(uid);
  const blocked = useBlocked();
  const [reporting, setReporting] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (me && uid === me.uid) router.replace("/profile");
  }, [me, uid, router]);

  if (member === undefined || !me) return <PageLoader />;
  if (!member) {
    return (
      <>
        <BackLink href="/dashboard" label="Back to home" />
        <EmptyState title="Member not found" body="This profile doesn't exist or has been closed." />
      </>
    );
  }

  const isBlocked = blocked.has(uid);
  const live = (listings ?? []).filter(isLive);
  const wants = [...member.wants.categoryIds.map(categoryLabel), ...member.wants.keywords];

  async function toggleBlock() {
    setBusy(true);
    try {
      if (isBlocked) await unblockMember(me!.uid, uid);
      else await blockMember(me!.uid, uid);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <BackLink href="/dashboard" label="Back to home" />
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-16">
        <section className="surface rounded-[18px] p-5 ring-1 ring-white sm:p-7 flex flex-col gap-6 self-start lg:sticky lg:top-28">
          <Avatar name={member.displayName} src={member.photoUrl} size={112} />
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-[2.3rem] leading-[1.05] text-ink-violet">{member.displayName}</h1>
            {member.location && (
              <p className="flex items-center gap-1.5 text-[15px] text-muted">
                <Icon name="pin" className="size-[18px] text-violet" />
                {formatLocation(member.location)}
              </p>
            )}
          </div>
          {member.bio && <p className="max-w-[40ch] text-[15px] leading-relaxed text-ink/85">{member.bio}</p>}
          <MemberStats listings={listings ?? []} ratings={ratings ?? []} />
          {wants.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-[13px] text-muted">Looking for</p>
              <p className="text-[15px] text-ink">{wants.join(", ")}</p>
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" size="sm" onClick={() => setReporting(true)} leading={<Icon name="flag" className="size-[18px]" />}>
              Report
            </Button>
            <Button variant="ghost" size="sm" onClick={toggleBlock} loading={busy} leading={<Icon name="ban" className="size-[18px]" />}>
              {isBlocked ? "Unblock" : "Block"}
            </Button>
          </div>
          {isBlocked && <p className="text-sm text-muted">You won&apos;t see their listings in your feed.</p>}
        </section>

        <div className="flex flex-col gap-14">
          <section aria-labelledby="listings-heading" className="flex flex-col gap-5">
            <h2 id="listings-heading" className="font-display text-[1.75rem] text-ink-violet">
              Up for grabs
            </h2>
            {listings === undefined ? (
              <PageLoader />
            ) : live.length === 0 ? (
              <p className="text-[15px] text-muted">Nothing listed right now.</p>
            ) : (
              <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3">
                {live.map((listing) => (
                  <li key={listing.id}>
                    <ListingCard listing={listing} />
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section aria-labelledby="reviews-heading" className="flex flex-col gap-5">
            <h2 id="reviews-heading" className="font-display text-[1.75rem] text-ink-violet">
              Reviews
            </h2>
            <Reviews ratings={ratings ?? []} />
          </section>
        </div>
      </div>
      <ReportDialog open={reporting} onClose={() => setReporting(false)} targetType="user" targetId={uid} targetLabel={member.displayName} />
    </>
  );
}
