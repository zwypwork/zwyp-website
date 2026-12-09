"use client";

import Link from "next/link";
import { Icon } from "@/components/icons/icon";
import { useRatings } from "@/components/market/hooks";
import { MemberStats } from "@/components/market/member-stats";
import { MyListings } from "@/components/market/my-listings";
import { Reviews } from "@/components/market/reviews";
import { SignOutButton } from "@/components/session/sign-out-button";
import { Avatar } from "@/components/ui/avatar";
import { formatLocation } from "@/lib/data/locations";
import { useIsAdmin, useMyListings } from "@/stores/market-store";
import { useProfile } from "@/stores/session-store";
import { WantsRack } from "./wants-rack";
import { SetupPrompt } from "@/components/session/setup-prompt";

const memberSince = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" });

/** The signed-in member's own profile and swap shelf. */
export function ProfileView() {
  const profile = useProfile();
  const listings = useMyListings();
  const ratings = useRatings(profile?.uid ?? null);
  const isAdmin = useIsAdmin();
  if (!profile) return null;

  const location = formatLocation(profile.location);

  return (
    <>
      <SetupPrompt className="mb-10" />
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-16">
        <section aria-labelledby="profile-name" className="surface rounded-[18px] p-5 ring-1 ring-white sm:p-7 flex flex-col gap-6 self-start lg:sticky lg:top-28">
          <Avatar name={profile.displayName} src={profile.photoUrl} size={120} />

          <div className="flex flex-col gap-2">
            <h1 id="profile-name" className="font-display text-[2.4rem] leading-[1.05] text-ink-violet text-balance">
              {profile.displayName}
            </h1>
            {location && (
              <p className="flex items-center gap-1.5 text-[15px] text-muted">
                <Icon name="pin" className="size-[18px] text-violet" />
                {location}
              </p>
            )}
          </div>

          {profile.bio ? (
            <p className="max-w-[40ch] text-pretty text-[15px] leading-relaxed text-ink/85">{profile.bio}</p>
          ) : (
            <Link
              href="/profile/edit"
              className="w-fit text-[15px] font-medium text-violet underline-offset-4 hover:underline"
            >
              Add a line about yourself
            </Link>
          )}

          <MemberStats listings={listings ?? []} ratings={ratings ?? []} />

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link
              href="/profile/edit"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-sm font-semibold text-ink ring-1 ring-line ring-inset transition-colors hover:bg-mist/50 hover:ring-lilac"
            >
              <Icon name="pencil" className="size-[18px]" />
              Edit profile
            </Link>
            <SignOutButton variant="secondary" />
            {isAdmin && (
              <Link href="/admin" className="text-sm font-semibold text-violet underline-offset-4 hover:underline">
                Reports
              </Link>
            )}
          </div>
          {profile.createdAt && (
            <p className="text-[13px] text-muted">Member since {memberSince.format(profile.createdAt)}</p>
          )}
        </section>

        <div className="flex flex-col gap-14">
          <section aria-labelledby="wants-heading" className="flex flex-col gap-5">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="wants-heading" className="font-display text-[1.75rem] text-ink-violet">
                What I&apos;m after
              </h2>
              <Link href="/profile/edit#wants" className="text-sm font-semibold text-violet underline-offset-4 hover:underline">
                Edit
              </Link>
            </div>
            <WantsRack wants={profile.wants} />
          </section>

          <section aria-labelledby="haves-heading" className="flex flex-col gap-5">
            <h2 id="haves-heading" className="font-display text-[1.75rem] text-ink-violet">
              My listings
            </h2>
            <MyListings listings={listings} />
          </section>

          <section aria-labelledby="reviews-heading" className="flex flex-col gap-5">
            <h2 id="reviews-heading" className="font-display text-[1.75rem] text-ink-violet">
              Reviews
            </h2>
            <Reviews ratings={ratings ?? []} />
          </section>
        </div>
      </div>
    </>
  );
}
