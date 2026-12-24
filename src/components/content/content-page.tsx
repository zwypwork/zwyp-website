import Link from "next/link";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/content/json-ld";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { breadcrumbData, type Crumb } from "@/lib/seo/structured-data";

type ContentPageProps = {
  /** Where this page sits, home first and this page last. */
  crumbs: Crumb[];
  heading: string;
  /** The page's answer in a few sentences, straight under the heading. */
  intro: ReactNode;
  /** Buttons or a date under the introduction. */
  aside?: ReactNode;
  children: ReactNode;
};

/** Frame for public reading pages: header, trail, heading, then content. */
export function ContentPage({ crumbs, heading, intro, aside, children }: ContentPageProps) {
  return (
    <>
      <JsonLd data={breadcrumbData(crumbs)} />
      <SiteHeader />
      <main className="shell pt-8 pb-12 lg:pt-12">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <ol className="flex flex-wrap gap-x-2">
            {crumbs.slice(0, -1).map((crumb) => (
              <li key={crumb.path} className="flex gap-x-2">
                <Link href={crumb.path} className="underline-offset-4 hover:text-violet hover:underline">
                  {crumb.name}
                </Link>
                <span aria-hidden>/</span>
              </li>
            ))}
            <li aria-current="page">{crumbs[crumbs.length - 1].name}</li>
          </ol>
        </nav>
        <h1 className="mt-4 max-w-[20ch] font-display text-[clamp(2.2rem,5.4vw,3.8rem)] leading-[1.05] tracking-[-0.015em] text-balance text-ink-violet">
          {heading}
        </h1>
        <div className="mt-5 max-w-[62ch] text-[1.125rem] leading-[1.7] text-ink">{intro}</div>
        {aside && <div className="mt-6">{aside}</div>}
        {children}
      </main>
      <SiteFooter />
    </>
  );
}

/** Questions people ask, answered in the open so they can be read and found without a click. */
export function Questions({ items, title = "Questions people ask" }: { items: { q: string; a: ReactNode }[]; title?: string }) {
  return (
    <section className="mt-14">
      <h2 className="font-display text-[clamp(1.7rem,3.4vw,2.3rem)] leading-tight text-ink-violet">{title}</h2>
      <dl className="mt-5 grid gap-x-12 gap-y-7 md:grid-cols-2">
        {items.map((item) => (
          <div key={item.q}>
            <dt className="text-[17px] font-semibold text-ink">{item.q}</dt>
            <dd className="mt-1.5 max-w-[60ch] leading-[1.7] text-ink/85">{item.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
