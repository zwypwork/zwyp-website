import type { Metadata } from "next";
import { BrandDetailsView } from "@/components/shop/brand-form";

export const metadata: Metadata = { title: "Shop details" };

export default function Page() {
  return <BrandDetailsView />;
}
