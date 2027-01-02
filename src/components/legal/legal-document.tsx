import type { ReactNode } from "react";
import { Lights } from "@/components/season/season";
import { Valance } from "@/components/brand/stall";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";
import { LEGAL } from "@/lib/config/legal";

/** Page frame for the privacy policy and terms: plain header, readable column, shared footer. */
export function LegalDocument({ title, intro, dated = true, children }: { title: string; intro: ReactNode; dated?: boolean; children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main>
        <header className="stall tone-ink">
          <Lights />
          <div className="stall-top">
            <div className="shell pt-8 pb-6 lg:pt-12">
              <h1 className="font-display text-[clamp(2.2rem,5.4vw,4.2rem)] leading-[1] tracking-[-0.015em]">{title}</h1>
              {dated && <p className="mt-3 text-[15px] opacity-90">In effect from {LEGAL.effectiveDate}</p>}
            </div>
          </div>
          <Valance />
        </header>
        <article className="shell pb-16 [&>*]:max-w-[68ch]">
          <div className="mt-7 text-[17px] leading-[1.7] text-ink">{intro}</div>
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
      <h2 className="font-display text-[1.5rem] leading-tight text-heading sm:text-[1.75rem]">{title}</h2>
      <div className="mt-3 flex flex-col gap-4 text-[16px] leading-[1.7] text-ink [&_a]:font-semibold [&_a]:text-link [&_a]:underline-offset-4 hover:[&_a]:underline [&_li]:pl-1 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-6">
        {children}
      </div>
    </section>
  );
}

export function ContactLink() {
  return <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a>;
}
