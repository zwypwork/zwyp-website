"use client";

import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { Stall } from "@/components/brand/stall";
import { WantsRack } from "@/components/profile/wants-rack";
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
      <Stall
        tone="violet"
        title={member.displayName}
        lead={<Avatar name={member.displayName} src={member.photoUrl} size={88} className="border-4 border-white" />}
        note={member.location && formatLocation(member.location)}
        className="!mb-5 sm:!mb-6"
      >
        <Button variant="inverse" size="sm" onClick={toggleBlock} loading={busy} leading={<Icon name="ban" className="size-[18px]" />}>
          {isBlocked ? "Unblock" : "Block"}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setReporting(true)} className="!text-white hover:!bg-white/15" leading={<Icon name="flag" className="size-[18px]" />}>
          Report
        </Button>
      </Stall>
      <MemberStats listings={listings ?? []} ratings={ratings ?? []} />
      <div className="mt-6 flex flex-col gap-10">
        {(member.bio || isBlocked) && (
          <div className="flex flex-col gap-2">
            {member.bio && <p className="max-w-[62ch] text-lg leading-relaxed text-pretty text-ink">{member.bio}</p>}
            {isBlocked && <p className="text-[15px] text-muted">You won&apos;t see their listings in your feed.</p>}
          </div>
        )}
        {(member.wants.categoryIds.length > 0 || member.wants.keywords.length > 0) && (
          <section aria-labelledby="wants-heading" className="flex flex-col gap-4">
            <h2 id="wants-heading" className="font-display text-[1.5rem] leading-tight text-ink-violet sm:text-[1.75rem]">
              Looking for
            </h2>
            <WantsRack wants={member.wants} label={`What ${member.displayName} is looking for`} />
          </section>
        )}
        <div className="flex flex-col gap-12">
          <section aria-labelledby="listings-heading" className="flex flex-col gap-5">
            <h2 id="listings-heading" className="font-display text-[1.5rem] leading-tight text-ink-violet sm:text-[1.75rem]">
              Up for grabs
            </h2>
            {listings === undefined ? (
              <PageLoader />
            ) : live.length === 0 ? (
              <p className="text-[15px] text-muted">Nothing listed right now.</p>
            ) : (
              <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-4">
                {live.map((listing) => (
                  <li key={listing.id}>
                    <ListingCard listing={listing} />
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section aria-labelledby="reviews-heading" className="flex flex-col gap-5">
            <h2 id="reviews-heading" className="font-display text-[1.5rem] leading-tight text-ink-violet sm:text-[1.75rem]">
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
