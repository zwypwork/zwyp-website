import Link from "next/link";
import { CompareTable, GuidePage } from "@/components/content/guide-page";
import { Section } from "@/components/legal/legal-document";
import { GUIDES } from "@/lib/content/guides";
import { pageMeta } from "@/lib/seo/site";

const guide = GUIDES.declutter;
export const metadata = pageMeta({ ...guide, article: guide });

export default function DeclutterGuide() {
  return (
    <GuidePage
      guide={guide}
      intro={
        <p>
          Go one shelf at a time and sort everything into four piles: keep, swap, give away, recycle. Working things go to people who
          want them, and only what&apos;s broken goes to scrap or e-waste. Nothing useful has to go in the bin.
        </p>
      }
    >
      <Section title="Where each unused thing can go">
        <CompareTable
          caption="Where unused things at home can go"
          head={["Lying unused", "If it works", "If it doesn't"]}
          rows={[
            ["Old phone", "Erase it, then swap it or give it as a spare", "E-waste collection"],
            ["Extra mixer grinder, iron or toaster", "Swap it, or give it to someone setting up home", "Repair shop or e-waste"],
            ["Gym equipment", "Swap it for something you'll use", "Scrap metal, if a part has cracked"],
            ["Bicycle", "Swap it for another size, or give it away", "A cycle shop, for parts"],
            ["Guitar or keyboard", "New strings or a clean, then swap", "Offer it as a repair project"],
            ["Books", "Swap or give away", "Paper recycling"],
            ["Clothes", "Swap the good ones as a bundle", "Cleaning cloth or textile recycling"],
          ]}
        />
      </Section>
      <Section title="Four piles, one shelf at a time">
        <ol className="flex list-decimal flex-col gap-2 pl-6">
          <li>Pick one shelf, drawer or box. Not the whole house.</li>
          <li>Take everything out, and put back only what you&apos;ve used this year or truly love.</li>
          <li>Test what&apos;s left. Working things go in the swap or give-away pile, broken ones in recycling.</li>
          <li>Photograph the swap pile the same day. A bag marked &quot;later&quot; goes back in the cupboard.</li>
          <li>Give each listing two weeks. After that, give the thing away.</li>
        </ol>
      </Section>
      <Section title="Old appliances lying unused">
        <p>
          Switch each one on before you decide. A second mixer grinder, an iron or a table fan is just what a student or a
          newly married couple needs. Say its age and whether you have the bill. Never pass on anything with a cut wire or a
          burning smell. See <Link href="/swap/furniture">home and kitchen things</Link>.
        </p>
      </Section>
      <Section title="Gym equipment, a bicycle or a guitar no one uses">
        <p>
          These take up the most room and are the easiest to swap, because someone is always about to start. Look at{" "}
          <Link href="/swap/sports-and-fitness">gym and sports gear</Link>, <Link href="/swap/cycles">cycles</Link> and{" "}
          <Link href="/swap/musical-instruments">instruments</Link> for what to check before you list yours.
        </p>
      </Section>
      <Section title="What about an old phone lying at home?">
        <p>
          Back it up, sign out of your Google account or iCloud, and erase it. Then swap it, or give it to someone who needs a
          spare. The <Link href="/swap/phones">phones page</Link> has the full list. If the battery is swollen, don&apos;t charge
          it: take it to an authorised e-waste collection point.
        </p>
      </Section>
      <Section title="How to stop it filling up again">
        <p>
          Swap instead of adding: one thing in, one thing out. It&apos;s the quiet advantage of an exchange over a sale. You get
          something you wanted, and the cupboard is no fuller than before.
        </p>
      </Section>
    </GuidePage>
  );
}
