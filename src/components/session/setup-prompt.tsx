"use client";

import Link from "next/link";
import { Icon } from "@/components/icons/icon";
import { buttonStyles } from "@/components/ui/button-styles";
import { clearReturnTo } from "@/lib/navigation/return-to";
import { useSessionStatus } from "@/stores/session-store";

/** Shown to members who skipped setup: what it unlocks and a way to finish it. */
export function SetupPrompt({ className, slim }: { className?: string; /** One line, for above the items. */ slim?: boolean }) {
  const status = useSessionStatus();
  if (status !== "onboarding") return null;

  if (slim) {
    return (
      <Link
        href="/onboarding"
        onClick={clearReturnTo}
        className={`flex min-h-12 items-center gap-3 rounded-2xl bg-marigold px-4 py-2.5 font-semibold text-ink-violet ${className ?? ""}`}
      >
        <Icon name="user" className="size-5 shrink-0" />
        <span className="flex-1 leading-snug">Finish your profile to list or respond</span>
        <Icon name="chevronRight" className="size-5 shrink-0" />
      </Link>
    );
  }

  return (
    <div
      className={`flex flex-col gap-3 rounded-2xl bg-marigold p-4 sm:flex-row sm:items-center sm:gap-4 sm:px-5 sm:py-3.5 ${className ?? ""}`}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-ink-violet">
        <Icon name="user" className="size-5" />
      </span>
      <div className="flex flex-1 flex-col gap-0.5">
        <p className="font-bold text-ink-violet">Finish your profile to list or respond to items</p>
        <p className="text-[15px] text-ink-violet">
          Add where you are and what you&apos;re after, so people nearby know who they&apos;re dealing with. It takes
          about a minute.
        </p>
      </div>
      <Link href="/onboarding" onClick={clearReturnTo} className={buttonStyles("primary", "sm")}>
        Finish setting up
      </Link>
    </div>
  );
}
