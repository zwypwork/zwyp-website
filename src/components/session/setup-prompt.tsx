"use client";

import Link from "next/link";
import { Icon } from "@/components/icons/icon";
import { buttonStyles } from "@/components/ui/button-styles";
import { clearReturnTo } from "@/lib/navigation/return-to";
import { useSessionStatus } from "@/stores/session-store";

/** Shown to members who skipped setup: what it unlocks and a way to finish it. */
export function SetupPrompt({ className }: { className?: string }) {
  const status = useSessionStatus();
  if (status !== "onboarding") return null;

  return (
    <div
      className={`flex flex-col gap-4 rounded-[24px] bg-white p-5 shadow-card ring-1 ring-line/60 sm:flex-row sm:items-center sm:gap-5 sm:p-6 ${className ?? ""}`}
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-mist text-violet">
        <Icon name="user" className="size-6" />
      </span>
      <div className="flex flex-1 flex-col gap-1">
        <p className="font-semibold text-ink">Finish your profile to swap, buy or list</p>
        <p className="text-sm text-muted">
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
