"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { ScreenLoader } from "@/components/brand/swap-loader";
import { SiteHeader } from "@/components/landing/site-header";
import { AlertToast } from "@/components/market/alert-toast";
import { SessionGate } from "@/components/session/session-gate";
import { MEMBER_STATUSES, useSessionStatus, type SessionStatus } from "@/stores/session-store";
import { AppHeader } from "./app-header";

/** Visitors can read these without an account. A page inside that needs one has its own gate. */
const OPEN_SECTIONS = ["community"];
const ANYONE: SessionStatus[] = [...MEMBER_STATUSES, "signedOut"];

/** Asks visitors to sign in, except in the sections open to everyone. */
export function AppGate({ children }: { children: ReactNode }) {
  // Pages with an ID in their address only know their section once opened.
  return (
    <Suspense fallback={<ScreenLoader />}>
      <SectionGate>{children}</SectionGate>
    </Suspense>
  );
}

function SectionGate({ children }: { children: ReactNode }) {
  const section = useSelectedLayoutSegment();
  return (
    <SessionGate allow={OPEN_SECTIONS.includes(section ?? "") ? ANYONE : MEMBER_STATUSES} renderHidden>
      {children}
    </SessionGate>
  );
}

/** The member's top bar, or the public one for visitors. */
export function ShellHeader() {
  if (useSessionStatus() === "signedOut") return <SiteHeader />;
  return (
    <>
      <AppHeader />
      <AlertToast />
    </>
  );
}
