import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoader } from "@/components/market/page-bits";
import { PostView } from "@/components/community/post-view";

export const metadata: Metadata = { title: "Post" };

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <PostView params={params} />
    </Suspense>
  );
}
