import Link from "next/link";
import { CompareTable, GuidePage } from "@/components/content/guide-page";
import { Section } from "@/components/legal/legal-document";
import { GUIDES } from "@/lib/content/guides";
import { pageMeta } from "@/lib/seo/site";

const guide = GUIDES.moving;
export const metadata = pageMeta({ ...guide, article: guide });

export default function MovingGuide() {
  return (
    <GuidePage
      guide={guide}
      intro={
        <p>
          Shifting with too much stuff? Decide early and move less. Take what you&apos;ll use in the first month, swap or give away what works but won&apos;t fit,
          and scrap what&apos;s broken. Start with furniture three to four weeks before the truck comes, because big things take the
          longest to find a home.
        </p>
      }
    >
      <Section title="What to do, week by week">
        <CompareTable
          caption="What to do with your things before moving house"
          head={["Before you move", "What to do", "Best for"]}
          rows={[
            ["4 weeks", "Measure the new home and list big things to swap", "Wardrobes, beds, sofas, fridges"],
            ["3 weeks", "List what works but you won't need", "Study tables, cycles, kitchen things, books"],
            ["2 weeks", "Switch open listings to \"Either\", so people can also ask for them free", "Anything without an offer"],
            ["1 week", "Give away the rest, to people who can collect on a fixed day", "Curtains, shelves, plants, buckets"],
            ["Last 2 days", "Call the kabadiwala, and take e-waste to a collection point", "Newspaper, metal, dead electronics"],
          ]}
        />
      </Section>
      <Section title="What to do with old furniture when moving">
        <ul>
          <li><strong>Measure first.</strong> Check the new door, lift and room before you pay to move a wardrobe that won&apos;t go in.</li>
          <li><strong>Ask for the cost of each big piece.</strong> If moving a table costs more than a used one there, let it go here.</li>
          <li><strong>Swap it for something small.</strong> A sofa for a good pair of headphones takes up far less of the truck.</li>
          <li><strong>Give it to someone who&apos;ll collect.</strong> They save you the labour. Say the floor, the lift and the last date.</li>
          <li><strong>Don&apos;t pass on termites or bed bugs.</strong> Treat it or scrap it, and never give it away without saying so.</li>
        </ul>
        <p>
          See what else to check in <Link href="/swap/furniture">exchanging old furniture</Link>.
        </p>
      </Section>
      <Section title="How to decide what to get rid of before relocating">
        <p>Ask three questions about each thing. One &quot;no&quot; is a reason to let it go.</p>
        <ul>
          <li>Have we used it in the past year?</li>
          <li>Will it fit, and work, in the new place?</li>
          <li>Would we buy it again today?</li>
        </ul>
        <p>
          Keep documents, chargers, medicines and one set of kitchen things out of the sorting, so they don&apos;t leave by mistake.
        </p>
      </Section>
      <Section title="Before anyone comes to collect">
        <ul>
          <li>Ask your society about gate passes, lift timings and moving hours.</li>
          <li>Empty every drawer and check behind the cushions.</li>
          <li>Fix a day and a time, and keep a second person in mind in case the first doesn&apos;t turn up.</li>
          <li>Have someone with you at home. Our <Link href={GUIDES.safety.path}>safety guide</Link> covers the rest.</li>
        </ul>
      </Section>
      <Section title="Already moved, and missing something?">
        <p>
          Swap from the other side. Set your location to the new area on Zwyp and see{" "}
          <Link href="/">what people nearby have listed</Link>. Somebody there is moving out too.
        </p>
      </Section>
    </GuidePage>
  );
}
