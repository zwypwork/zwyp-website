"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { PageLoader } from "@/components/market/page-bits";
import { rememberReturnTo } from "@/lib/navigation/return-to";
import { useSessionStatus } from "@/stores/session-store";

/**
 * Swapping, buying and listing need a finished profile (name, where you are,
 * what you're after), so the other person knows who they're dealing with.
 * Members who skipped setup are sent to finish it, then brought back here.
 */
export function RequireSetup({ children }: { children: ReactNode }) {
  const status = useSessionStatus();
  const router = useRouter();

  useEffect(() => {
    if (status !== "onboarding") return;
    rememberReturnTo(window.location.pathname + window.location.search);
    router.replace("/onboarding");
  }, [status, router]);

  if (status !== "ready") return <PageLoader label="Checking your profile" />;
  return children;
}
