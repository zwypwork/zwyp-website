import type { Metadata } from "next";
import { ShareView } from "@/components/community/share-view";

export const metadata: Metadata = { title: "Share a purchase" };

export default function Page() {
  return <ShareView />;
}
