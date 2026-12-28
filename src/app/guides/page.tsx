import Link from "next/link";
import { ContentPage } from "@/components/content/content-page";
import { GUIDE_GROUPS } from "@/lib/content/guides";
import { pageMeta } from "@/lib/seo/site";

export const metadata = pageMeta({
  path: "/guides",
  title: "Guides to swapping and giving things away",
  description: "Plain guides from Zwyp: exchanging without money, swapping safely, OLX alternatives, and what to do with things when you move or declutter.",
});

export default function GuidesPage() {
  return (
    <ContentPage
      crumbs={[
        { name: "Home", path: "/" },
        { name: "Guides", path: "/guides" },
      ]}
      heading="Guides to swapping and giving"
      intro={<p>Short, practical answers to what people ask before their first swap.</p>}
    >
      <div className="grid gap-x-14 lg:grid-cols-2">
        {GUIDE_GROUPS.map((group) => (
          <section key={group.title} className="mt-10">
            <h2 className="font-display text-[1.5rem] leading-tight text-ink-violet sm:text-[1.75rem]">{group.title}</h2>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {group.guides.map((guide) => (
                <li key={guide.path} lang={guide.language} className="py-5">
                  <h3 className="text-[1.125rem] leading-snug font-bold">
                    <Link href={guide.path} className="text-ink-violet hover:text-violet">
                      {guide.heading}
                    </Link>
                  </h3>
                  <p className="mt-1.5 leading-[1.7] text-ink/85">{guide.description}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </ContentPage>
  );
}
