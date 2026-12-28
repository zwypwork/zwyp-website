import Link from "next/link";
import { ContentPage, Questions } from "@/components/content/content-page";
import { ListItemLink } from "@/components/content/list-item-link";
import { SwapLoop } from "@/components/landing/swap-scene";
import { Section } from "@/components/legal/legal-document";
import { STATES } from "@/lib/data/locations";
import { GUIDES } from "@/lib/content/guides";
import { pageMeta } from "@/lib/seo/site";

export const metadata = pageMeta({
  path: "/how-it-works",
  title: "What is Zwyp and how does it work?",
  description: "Zwyp is a free online barter system for India. How to list an item, choose from the replies, meet and swap, plus what it costs and how to stay safe.",
});

const CITIES = STATES.reduce((total, state) => total + state.cities.length, 0);

export default function HowItWorksPage() {
  return (
    <ContentPage
      crumbs={[
        { name: "Home", path: "/" },
        { name: "How it works", path: "/how-it-works" },
      ]}
      tone="ink"
      art={<SwapLoop tone="dark" className="w-[30rem] [--legs:var(--color-lilac)]" />}
      heading="What is Zwyp and how does it work?"
      intro={
        <p>
          Zwyp is an online barter system for India: an app that runs in your browser, where people exchange things instead of
          buying them. You list something you have, people nearby reply with what they&apos;d give for it or why they need it, and you choose one of them. You chat, meet in person and swap. It
          costs nothing, and no money passes between you.
        </p>
      }
      aside={<ListItemLink label="List your first item" />}
    >
      <div className="max-w-[68ch]">
        <Section title="1. List what you have">
          <p>
            Add up to six photos, a title, the condition and your area. Then choose how you&apos;ll part with it: swap it,
            give it away, or stay open to either. If you know what you&apos;d like in return, say so. It brings better offers.
          </p>
        </Section>
        <Section title="2. Read the replies">
          <p>
            For a swap, people offer one of their own items, and you can ask for a different one of theirs instead. For a
            give-away, they tell you why they&apos;d like it. Replies you don&apos;t answer close after 48 hours.
          </p>
        </Section>
        <Section title="3. Pick one person">
          <p>
            When you pick someone, both items are reserved so nobody else can ask for them, and a private chat opens. If it
            falls through, either of you can cancel and the items go straight back up.
          </p>
        </Section>
        <Section title="4. Meet and swap">
          <p>
            Agree a public place and a time. Check the item before you hand yours over. When you&apos;re both happy, you both
            confirm on Zwyp, the chat closes, and you rate each other.
          </p>
          <p>
            Before your first meeting, read <Link href={GUIDES.safety.path}>how to swap with a stranger safely</Link>.
          </p>
        </Section>
        <Section title="What you get for swapping">
          <p>
            Completing a swap can earn you a scratch card with Zwyp Coins. You can use coins to feature one of your listings,
            or for money off in the Shop, where approved brands sell new things. Coins can&apos;t be bought or turned into cash.
          </p>
        </Section>
      </div>

      <Questions
        items={[
          { q: "Does Zwyp cost anything?", a: "No. Joining, listing, swapping and giving away are free." },
          { q: "Do I need to download an app?", a: "No. Zwyp works in the browser on your phone or computer. On a phone you can add it to your home screen and it opens like an app." },
          { q: "Where in India does it work?", a: `Everywhere. You can set your location to any state or union territory, with ${CITIES} cities and towns to choose from. Browse shows the nearest items first.` },
          { q: "Can I look around without an account?", a: "Yes. Anyone can see what's listed. You need a free account to open an item, reply or list something, and you must be 18 or older." },
          { q: "Can people sell things to each other here?", a: "No. Members swap or give away. Only approved brands sell, in the Shop." },
          { q: "What if the other person doesn't turn up?", a: "Cancel the swap so your item goes back up, and report the member if they wasted your time on purpose. Neither item is lost, because nothing changes hands until you meet." },
        ]}
      />
    </ContentPage>
  );
}
