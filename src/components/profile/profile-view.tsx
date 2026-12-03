"use client";

import Link from "next/link";
import { Icon } from "@/components/icons/icon";
import { Avatar } from "@/components/ui/avatar";
import { formatLocation } from "@/lib/data/locations";
import { useProfile } from "@/stores/session-store";
import { WantsRack } from "./wants-rack";

const memberSince = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" });

/** The signed-in member's own profile and swap shelf. */
export function ProfileView() {
  const profile = useProfile();
  if (!profile) return null;

  const location = formatLocation(profile.location);
  const { itemsListed, swapsCompleted } = profile.stats;

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-16">
      <section aria-labelledby="profile-name" className="flex flex-col gap-6 lg:sticky lg:top-28 lg:self-start">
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

        <dl className="flex gap-8 border-y border-line py-4">
          <div>
            <dt className="text-[13px] text-muted">Swaps done</dt>
            <dd className="text-2xl font-semibold tabular-nums text-ink-violet">{swapsCompleted}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-muted">Items listed</dt>
            <dd className="text-2xl font-semibold tabular-nums text-ink-violet">{itemsListed}</dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link
            href="/profile/edit"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-ink ring-1 ring-line ring-inset transition-colors hover:bg-mist/50 hover:ring-lilac"
          >
            <Icon name="pencil" className="size-[18px]" />
            Edit profile
          </Link>
          {profile.createdAt && (
            <span className="text-[13px] text-muted">Member since {memberSince.format(profile.createdAt)}</span>
          )}
        </div>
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
            Up for swap
          </h2>
          <EmptyShelf />
        </section>
      </div>
    </div>
  );
}

/** Empty state for the member's listed items, drawn as an unwritten tag. */
function EmptyShelf() {
  return (
    <div className="flex flex-col items-start gap-5 rounded-(--radius-panel) border-2 border-dashed border-lilac/70 px-6 py-8 sm:flex-row sm:items-center sm:px-8">
      <svg viewBox="0 0 120 64" className="h-16 w-30 shrink-0 text-lilac" aria-hidden>
        <path
          d="M14 4h88a14 14 0 0 1 14 14v28a14 14 0 0 1-14 14H14L4 46V18Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeDasharray="6 6"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="32" r="5" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d="M36 26h50M36 38h30" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <div className="flex flex-col gap-1">
        <p className="font-semibold text-ink">Nothing listed yet</p>
        <p className="max-w-[48ch] text-pretty text-[15px] leading-relaxed text-muted">
          Things you put up for swap will appear here, along with the people who want them.
        </p>
      </div>
    </div>
  );
}
