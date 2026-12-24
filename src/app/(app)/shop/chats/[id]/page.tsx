import type { Metadata } from "next";
import { Suspense } from "react";
import { PageLoader } from "@/components/market/page-bits";
import { ChatView } from "@/components/shop/chats-view";

export const metadata: Metadata = { title: "Shop messages" };

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageLoader />}>
      <ChatView params={params} />
    </Suspense>
  );
}
