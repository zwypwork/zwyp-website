"use client";

import { clsx } from "clsx";
import Link from "next/link";
import { Stall } from "@/components/brand/stall";
import { Icon } from "@/components/icons/icon";
import { useRatings } from "@/components/market/hooks";
import { MemberStats } from "@/components/market/member-stats";
import { MyListings } from "@/components/market/my-listings";
import { Reviews } from "@/components/market/reviews";
import { SignOutButton } from "@/components/session/sign-out-button";
import { buttonStyles } from "@/components/ui/button-styles";
import { Avatar } from "@/components/ui/avatar";
import { LookChoice } from "@/components/ui/look-choice";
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
      <Stall
        tone="violet"
        title={profile.displayName}
        lead={<Avatar name={profile.displayName} src={profile.photoUrl} size={88} className="border-4 border-white" />}
        note={[location, profile.createdAt && `here since ${memberSince.format(profile.createdAt)}`].filter(Boolean).join(", ")}
        className="!mb-5 sm:!mb-6"
      >
        <Link href="/profile/edit" className={buttonStyles("inverse", "sm")}>
          <Icon name="pencil" className="size-[18px]" />
          Edit profile
        </Link>
        <SignOutButton variant="ghost" className="!text-white hover:!bg-white/15" />
        {isAdmin && (
          <Link href="/admin" className={clsx(buttonStyles("ghost", "sm"), "!text-white hover:!bg-white/15")}>
            Reports
          </Link>
        )}
      </Stall>
      <SetupPrompt className="mb-5 sm:mb-6" />
      <MemberStats listings={listings ?? []} ratings={ratings ?? []} />
      {profile.bio ? (
        <p className="mt-6 max-w-[62ch] text-lg leading-relaxed text-pretty text-ink">{profile.bio}</p>
      ) : (
        <Link href="/profile/edit" className="mt-6 inline-block font-semibold text-link underline-offset-4 hover:underline">
          Add a line about yourself
        </Link>
      )}
      <div className="mt-10">
        <div className="flex flex-col gap-12">
          <section aria-labelledby="wants-heading" className="flex flex-col gap-5">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="wants-heading" className="font-display text-[1.5rem] leading-tight text-heading sm:text-[1.75rem]">
                What I&apos;m after
              </h2>
              <Link href="/profile/edit#wants" className="text-sm font-semibold text-link underline-offset-4 hover:underline">
                Edit
              </Link>
            </div>
            <WantsRack wants={profile.wants} />
          </section>

          <section aria-labelledby="haves-heading" className="flex flex-col gap-5">
            <h2 id="haves-heading" className="font-display text-[1.5rem] leading-tight text-heading sm:text-[1.75rem]">
              My listings
            </h2>
            <MyListings listings={listings} />
          </section>

          <section aria-labelledby="reviews-heading" className="flex flex-col gap-5">
            <h2 id="reviews-heading" className="font-display text-[1.5rem] leading-tight text-heading sm:text-[1.75rem]">
              Reviews
            </h2>
            <Reviews ratings={ratings ?? []} />
          </section>

          <section aria-labelledby="look-heading" className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-line pt-8">
            <div>
              <h2 id="look-heading" className="font-display text-[1.5rem] leading-tight text-heading sm:text-[1.75rem]">
                Theme
              </h2>
              <p className="mt-1 text-[15px] text-muted">System follows your device. Your choice stays in this browser.</p>
            </div>
            <LookChoice className="max-sm:w-full" />
          </section>

          <p className="text-[15px] text-muted">
            Leaving Zwyp?{" "}
            <Link href="/delete-account" className="font-semibold text-link underline-offset-4 hover:underline">
              Delete my account
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
