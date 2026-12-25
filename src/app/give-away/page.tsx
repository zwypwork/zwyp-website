import Link from "next/link";
import { CategoryLinks } from "@/components/content/category-links";
import { Gift } from "@/components/brand/objects";
import { ContentPage, Questions } from "@/components/content/content-page";
import { ListItemLink } from "@/components/content/list-item-link";
import { LiveItems } from "@/components/content/live-items";
import { Section } from "@/components/legal/legal-document";
import { buttonStyles } from "@/components/ui/button-styles";
import { pageMeta } from "@/lib/seo/site";
import { publicListings } from "@/lib/server/public-listings";

export const metadata = pageMeta({
  path: "/give-away",
  title: "Give away free stuff or find free items near you",
  description: "Give away things you no longer need to someone nearby who wants them, or find free items near you in India. You choose who gets it. Free to use on Zwyp.",
});

export default async function GiveAwayPage() {
  const items = (await publicListings()).filter((item) => item.type !== "swap").slice(0, 16);

  return (
    <ContentPage
      crumbs={[
        { name: "Home", path: "/" },
        { name: "Give away", path: "/give-away" },
      ]}
      tone="leaf"
      art={<Gift size={170} />}
      heading="Give things away, or find something free near you"
      intro={
        <p>
          Someone nearby could use the thing you&apos;re about to throw out. List it on Zwyp as a give-away, read why people
          want it, and choose who gets it. If you&apos;re looking for something, tell the owner why it should go to you.
        </p>
      }
      aside={
        <div className="flex flex-wrap gap-3">
          <ListItemLink label="Give something away" />
          <Link href="/" className={buttonStyles("secondary")}>
            See everything on Zwyp
          </Link>
        </div>
      }
    >
      <LiveItems items={items} title="Free, or open to being given away" />

      <div className="grid gap-x-14 lg:grid-cols-2">
        <Section title="How to give something away">
          <ol className="flex list-decimal flex-col gap-2 pl-6">
            <li>Take a clear photo and say honestly what condition it&apos;s in.</li>
            <li>Choose &quot;Give away&quot; and set your area. Your exact address is never asked for or shown.</li>
            <li>Read the replies. Each person says why they&apos;d like it.</li>
            <li>Pick one. Chat opens with that person only, so you aren&apos;t answering twenty people.</li>
            <li>Meet, hand it over, and both confirm.</li>
          </ol>
        </Section>
        <Section title="How to ask for something free">
          <ul>
            <li>Say what you&apos;ll use it for. A real reason gets picked more often than &quot;Is this available?&quot;</li>
            <li>Say when you can collect it. The owner usually wants it gone soon.</li>
            <li>Turn up when you said you would, and bring a bag or a friend for anything heavy.</li>
            <li>Never pay. If someone asks for money for a give-away, report them.</li>
          </ul>
        </Section>
      </div>

      <div className="max-w-[68ch]">
        <Section title="Give away, or donate to an NGO?">
          <p>
            Giving to a person suits single things in good shape: a table, a pram, a set of textbooks. You know exactly who
            gets it and they collect it. An NGO suits larger amounts, such as bags of clothes or a whole kitchen, and some
            will send a vehicle. Call first, because many only take certain things.
          </p>
          <p>
            Broken electronics and batteries shouldn&apos;t go to either. Take them to an authorised e-waste collection point.
          </p>
        </Section>
      </div>

      <Questions
        items={[
          { q: "Is it really free?", a: "Yes. The person receiving it pays nothing, and Zwyp charges nothing to list, give or collect." },
          { q: "Do I have to give it to the first person who asks?", a: "No. You can read every reply and choose, or choose no one. Replies you don't answer close after 48 hours." },
          { q: "Can I give away and swap the same thing?", a: "Yes. Choose \"Either\" and you'll see people offering something in return as well as people asking for it free." },
          { q: "Does Zwyp collect or deliver?", a: "No. The two of you agree where and when to meet in the chat." },
        ]}
      />
      <CategoryLinks title="Looking to swap instead?" />
    </ContentPage>
  );
}
