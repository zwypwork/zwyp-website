import type { Metadata } from "next";
import { NotificationsView } from "@/components/market/notifications-view";

export const metadata: Metadata = { title: "Alerts" };

export default function NotificationsPage() {
  return <NotificationsView />;
}
