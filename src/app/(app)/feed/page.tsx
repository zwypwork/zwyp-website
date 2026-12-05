import type { Metadata } from "next";
import { FeedView } from "@/components/market/feed-view";

export const metadata: Metadata = { title: "Browse" };

export default function FeedPage() {
  return <FeedView />;
}
