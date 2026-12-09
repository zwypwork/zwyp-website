import Link from "next/link";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/brand/logo-mark";
import { SiteFooter } from "@/components/landing/site-footer";
import { LEGAL } from "@/lib/config/legal";

/** Page frame for the privacy policy and terms: plain header, readable column, shared footer. */
export function LegalDocument({ title, intro, children }: { title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <>
      <header className="border-b border-line/70">
        <div className="shell flex h-16 items-center">
          <Link href="/" className="flex items-center gap-2.5 rounded-lg" aria-label="Zwyp home">
            <LogoMark className="size-8" />
            <span className="font-display text-[22px] leading-none text-ink-violet">zwyp</span>
          </Link>
        </div>
      </header>

      <main className="shell pt-12 pb-20 lg:pt-16">
        <article className="max-w-[68ch]">
          <h1 className="font-display text-[clamp(2.2rem,6vw,3.4rem)] leading-[1.05] text-ink-violet">{title}</h1>
          <p className="mt-3 text-sm text-muted">In effect from {LEGAL.effectiveDate}</p>
          <div className="mt-8 text-[17px] leading-[1.7] text-ink">{intro}</div>
          <div className="mt-4 flex flex-col">{children}</div>
        </article>
      </main>

      <SiteFooter />
    </>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-[1.6rem] leading-tight text-ink-violet">{title}</h2>
      <div className="mt-3 flex flex-col gap-4 text-[16px] leading-[1.7] text-ink [&_a]:font-semibold [&_a]:text-violet [&_a]:underline-offset-4 hover:[&_a]:underline [&_li]:pl-1 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-6">
        {children}
      </div>
    </section>
  );
}

export function ContactLink() {
  return <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a>;
}
