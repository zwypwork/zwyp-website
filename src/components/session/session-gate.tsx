"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { ScreenLoader } from "@/components/brand/swap-loader";
import { rememberReturnTo, takeReturnTo } from "@/lib/navigation/return-to";
import { STATUS_HOME, useSessionStatus, type SessionStatus } from "@/stores/session-store";

type SessionGateProps = {
  /** Statuses allowed to see this content; anyone else is sent to their home route. */
  allow: SessionStatus[];
  /**
   * Keep children rendered (but hidden) while the session resolves, so they
   * stay in the prerendered shell. Use for layouts whose pages tolerate a
   * missing profile; leave off when children read session state on mount.
   */
  renderHidden?: boolean;
  children: ReactNode;
};

/** Client-side route guard driven by the session status. */
export function SessionGate({ allow, renderHidden = false, children }: SessionGateProps) {
  const status = useSessionStatus();
  const router = useRouter();
  const allowed = allow.includes(status);

  useEffect(() => {
    if (status === "initializing" || allowed) return;
    if (status === "signedOut") {
      // Come back here after signing in.
      rememberReturnTo(window.location.pathname + window.location.search);
      router.replace(STATUS_HOME.signedOut);
      return;
    }
    router.replace(takeReturnTo() ?? STATUS_HOME[status]);
  }, [status, allowed, router]);

  if (renderHidden) {
    return (
      <>
        {!allowed && <ScreenLoader />}
        <div hidden={!allowed}>{children}</div>
      </>
    );
  }

  if (!allowed) return <ScreenLoader />;
  return children;
}
