"use client";

import Link from "next/link";
import { buttonStyles } from "@/components/ui/button-styles";
import { rememberReturnTo } from "@/lib/navigation/return-to";
import { useSessionStatus } from "@/stores/session-store";

/** "List something": straight to the form for members, through sign-up for everyone else. */
export function ListItemLink({ label = "List something" }: { label?: string }) {
  const status = useSessionStatus();
  const member = status === "ready" || status === "onboarding";
  return (
    <Link
      href={member ? "/listings/new" : "/sign-up"}
      onClick={member ? undefined : () => rememberReturnTo("/listings/new")}
      className={buttonStyles("primary")}
    >
      {label}
    </Link>
  );
}
