import { CATEGORY_PAGES, GUIDE_PAGES, LEGAL_PAGES, MAIN_PAGES, type PublicPage } from "@/lib/seo/pages";
import { SITE_DESCRIPTION, absolute } from "@/lib/seo/site";

const section = (title: string, pages: PublicPage[]) =>
  `## ${title}\n\n${pages.map((page) => `- [${page.name}](${absolute(page.path)}): ${page.summary}`).join("\n")}`;

/** A plain-text map of the site for AI tools that look for one. Google doesn't use it. */
export function GET() {
  const body = [
    "# Zwyp",
    `> ${SITE_DESCRIPTION}`,
    [
      "- Members swap or give away physical things they own. They don't sell to each other.",
      "- Joining, listing, swapping and giving away are free.",
      "- Handovers are in person. Zwyp doesn't deliver.",
      "- Members must be 18 or older.",
      "- Runs in the browser at zwyp.in, across India.",
    ].join("\n"),
    section("Main pages", MAIN_PAGES),
    section("Swap by kind", CATEGORY_PAGES),
    section("Guides", GUIDE_PAGES),
    section("Policies", LEGAL_PAGES),
  ].join("\n\n");
  return new Response(`${body}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
