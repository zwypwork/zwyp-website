import type { Metadata } from "next";
import { Suspense } from "react";
import { ShareView } from "@/components/community/share-view";
import { PageLoader } from "@/components/market/page-bits";
import { SessionGate } from "@/components/session/session-gate";
import { MEMBER_STATUSES } from "@/stores/session-store";

export const metadata: Metadata = { title: "Write a post" };

export default function Page() {
  return (
    <SessionGate allow={MEMBER_STATUSES}>
      <Suspense fallback={<PageLoader />}>
        <ShareView />
      </Suspense>
    </SessionGate>
  );
}
