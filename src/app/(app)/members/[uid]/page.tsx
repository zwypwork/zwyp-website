import type { Metadata } from "next";
import { Suspense } from "react";
import { MemberView } from "@/components/market/member-view";
import { PageLoader } from "@/components/market/page-bits";

export const metadata: Metadata = { title: "Member" };

export default function MemberPage({ params }: { params: Promise<{ uid: string }> }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <MemberView params={params} />
    </Suspense>
  );
}
