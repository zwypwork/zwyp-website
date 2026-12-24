import type { Metadata } from "next";
import { NewProductView } from "@/components/shop/product-form";

export const metadata: Metadata = { title: "Add a product" };

export default function Page() {
  return <NewProductView />;
}
