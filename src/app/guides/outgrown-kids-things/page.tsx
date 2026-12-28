import Link from "next/link";
import { CompareTable, GuidePage } from "@/components/content/guide-page";
import { Section } from "@/components/legal/legal-document";
import { GUIDES } from "@/lib/content/guides";
import { pageMeta } from "@/lib/seo/site";

const guide = GUIDES.kids;
export const metadata = pageMeta({ ...guide, article: guide });

export default function KidsGuide() {
  return (
    <GuidePage
      guide={guide}
      intro={
        <p>
          Sort it by age, wash it, and swap it as a bundle with a family whose child is a size behind yours. Give away what nobody
          wants to swap, keep a few favourites, and don&apos;t pass on used car seats, broken toys or anything with loose small parts.
        </p>
      }
    >
      <Section title="What goes where">
        <CompareTable
          caption="What to do with things children have outgrown"
          head={["What you have", "Best next step", "Check first"]}
          rows={[
            ["Clothes in good shape", "Swap as a bundle by age", "Stains, buttons, stretched elastic"],
            ["Party wear and school blazers", "Swap one for one in the next size", "Measurements, and the school if it has a crest"],
            ["Toys and puzzles", "Swap by the box, for the next age", "Missing pieces, leaking batteries"],
            ["Prams, cots and high chairs", "Swap or give away soon after you stop using them", "Brakes, straps and locks"],
            ["Bottles and teethers", "Don't pass them on. Recycle what you can", "They wear out and are hard to clean fully"],
            ["Worn-out clothes", "Use as cleaning cloth, or textile recycling", "Cut off buttons and zips to reuse"],
          ]}
        />
      </Section>
      <Section title="What to do with outgrown kids' clothes">
        <p>
          Bundle them. Ten things for ages two to three, in one photo, go faster than ten separate listings, and the other
          parent gets a season&apos;s clothes in one trip. Write the age, the brand sizes and whether they&apos;re for summer or
          winter. Ask for a bundle in the next size. The <Link href="/swap/clothes">clothes page</Link> has more on what to check.
        </p>
      </Section>
      <Section title="Old toys your child doesn't play with">
        <ul>
          <li>Put them out of sight for a month first. If nobody asks, they&apos;re ready to go.</li>
          <li>Let your child choose what to swap, and what to look for in return. It makes goodbye easier.</li>
          <li>Tape the pieces of each puzzle or game in its own bag, and count them.</li>
          <li>See <Link href="/swap/toys">what other parents are swapping</Link>.</li>
        </ul>
      </Section>
      <Section title="Baby items no longer needed">
        <p>
          Cots, prams, carriers and high chairs are used for a year or two and cost a lot new, so they swap well. List them
          while they&apos;re still clean and you still have the manual. If you&apos;d rather help someone, choose
          &quot;Give away&quot;, read why people need them, and pick a family.
        </p>
      </Section>
      <Section title="What never to pass on">
        <ul>
          <li>A car seat that has been in a crash, or one whose age you don&apos;t know.</li>
          <li>Toys with loose button batteries, sharp edges or peeling paint.</li>
          <li>A cot with missing screws or a side that doesn&apos;t lock.</li>
          <li>Opened baby food, formula or medicines.</li>
        </ul>
      </Section>
    </GuidePage>
  );
}
