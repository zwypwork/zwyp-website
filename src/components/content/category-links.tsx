import Link from "next/link";
import { CATEGORY_GUIDES, categoryPath } from "@/lib/content/categories";

/** Links to the page for each kind of thing, leaving out the one you're on. */
export function CategoryLinks({ except, title }: { except?: string; title: string }) {
  return (
    <section className="mt-14">
      <h2 className="font-display text-[clamp(1.7rem,3.4vw,2.3rem)] leading-tight text-ink-violet">{title}</h2>
      <ul className="mt-5 flex flex-wrap gap-2.5">
        {CATEGORY_GUIDES.filter((guide) => guide.slug !== except).map((guide) => (
          <li key={guide.slug}>
            <Link
              href={categoryPath(guide)}
              prefetch={false}
              className="inline-flex h-11 items-center rounded-lg bg-white px-4 font-semibold text-ink ring-1 ring-line hover:text-violet hover:ring-lilac"
            >
              {guide.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
