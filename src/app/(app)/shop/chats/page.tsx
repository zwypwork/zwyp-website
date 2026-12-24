import type { Metadata } from "next";
import { ChatsView } from "@/components/shop/chats-view";

export const metadata: Metadata = { title: "Shop messages" };

export default function Page() {
  return <ChatsView />;
}
