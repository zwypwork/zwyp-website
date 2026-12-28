import Link from "next/link";
import type { ReactNode } from "react";
import { ContentPage } from "@/components/content/content-page";
import { JsonLd } from "@/components/content/json-ld";
import { ListItemLink } from "@/components/content/list-item-link";
import { buttonStyles } from "@/components/ui/button-styles";
import { readNext, type Guide } from "@/lib/content/guides";
import { articleData } from "@/lib/seo/structured-data";

const longDate = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** A guide: the answer first, then the detail in one readable column. */
export function GuidePage({ guide, intro, children }: { guide: Guide; intro: ReactNode; children: ReactNode }) {
  return (
    <ContentPage
      crumbs={[
        { name: "Home", path: "/" },
        { name: "Guides", path: "/guides" },
        { name: guide.name, path: guide.path },
      ]}
      tone="ink"
      lang={guide.language}
      heading={guide.heading}
      intro={intro}
      aside={
        <p lang="en" className="text-[15px] opacity-90">
          By Zwyp, updated <time dateTime={guide.updated}>{longDate.format(new Date(guide.updated))}</time>
        </p>
      }
    >
      <JsonLd data={articleData(guide)} />
      <article className="max-w-[68ch]">{children}</article>
      <div lang="en" className="mt-10 flex flex-wrap gap-3">
        <ListItemLink />
        <Link href="/" className={buttonStyles("secondary")}>
          See what&apos;s up for swap
        </Link>
      </div>
      <nav lang="en" aria-label="More guides" className="mt-14">
        <h2 className="font-display text-[1.5rem] leading-tight text-ink-violet sm:text-[1.75rem]">Read next</h2>
        <ul className="mt-3 flex flex-col gap-2">
          {readNext(guide).map((other) => (
            <li key={other.path}>
              <Link href={other.path} lang={other.language} className="font-semibold text-violet underline-offset-4 hover:underline">
                {other.heading}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </ContentPage>
  );
}

/** A comparison people can scan. Scrolls sideways on small screens. */
export function CompareTable({ caption, head, rows }: { caption: string; head: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl bg-white ring-1 ring-line" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full min-w-[560px] text-left text-[15px] leading-relaxed">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-mist text-ink-violet">
          <tr>
            {head.map((cell) => (
              <th key={cell} scope="col" className="px-4 py-3 font-semibold">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([first, ...rest]) => (
            <tr key={first} className="border-t border-line align-top">
              <th scope="row" className="px-4 py-3 font-semibold">
                {first}
              </th>
              {rest.map((cell, index) => (
                <td key={head[index + 1]} className="px-4 py-3">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
