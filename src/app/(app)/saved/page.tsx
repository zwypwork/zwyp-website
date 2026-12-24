import type { Metadata } from "next";
import { SavedView } from "@/components/market/saved-view";

export const metadata: Metadata = { title: "Saved items" };

export default function Page() {
  return <SavedView />;
}
