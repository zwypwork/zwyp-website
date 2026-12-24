import type { Metadata } from "next";
import { CoinsView } from "@/components/coins/coins-view";

export const metadata: Metadata = { title: "Zwyp Coins" };

export default function Page() {
  return <CoinsView />;
}
