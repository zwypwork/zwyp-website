import type { Metadata } from "next";
import { AdminView } from "@/components/market/admin-view";

export const metadata: Metadata = { title: "Reports" };

export default function AdminPage() {
  return <AdminView />;
}
