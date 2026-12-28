import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/landing/site-header";
import { buttonStyles } from "@/components/ui/button-styles";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="shell flex min-h-[60vh] flex-col items-start justify-center gap-4 py-16">
        <h1 className="font-display text-[clamp(2.2rem,5.4vw,3.6rem)] leading-[1.04] text-balance text-heading">This page isn&apos;t here</h1>
        <p className="max-w-[46ch] text-lg text-muted">The link may be old, or the item may have been taken down.</p>
        <Link href="/" className={buttonStyles("primary")}>
          See what&apos;s up for swap
        </Link>
      </main>
    </>
  );
}
