import Link from "next/link";
import { CategoryLinks } from "@/components/content/category-links";
import { ContentPage, Questions } from "@/components/content/content-page";
import { ListItemLink } from "@/components/content/list-item-link";
import { LiveItems } from "@/components/content/live-items";
import { SwapLoop } from "@/components/landing/swap-scene";
import { buttonStyles } from "@/components/ui/button-styles";
import { GUIDES } from "@/lib/content/guides";
import { pageMeta } from "@/lib/seo/site";
import { publicListings } from "@/lib/server/public-listings";

export const metadata = pageMeta({
  path: "/swap",
  title: "Swap items online: item exchange with people near you",
  description: "Peer-to-peer barter with people near you in India. See what's up for exchange on Zwyp now, from books and clothes to phones and furniture. Free to use.",
});

export default async function SwapPage() {
  const items = (await publicListings()).filter((item) => item.type !== "give").slice(0, 16);

  return (
    <ContentPage
      crumbs={[
        { name: "Home", path: "/" },
        { name: "Swap", path: "/swap" },
      ]}
      art={<SwapLoop tone="dark" className="w-[30rem]" />}
      heading="Swap things with people near you"
      intro={
        <p>
          Put up something you no longer use, say what you&apos;d like for it, and see who offers. Or find something you
          want below and offer one of your own things in return. It&apos;s peer-to-peer barter: no money changes hands, and Zwyp
          takes nothing for it.
        </p>
      }
      aside={
        <div className="flex flex-wrap gap-3">
          <ListItemLink />
          <Link href="/how-it-works" className={buttonStyles("secondary")}>
            How a swap works
          </Link>
        </div>
      }
    >
      <LiveItems items={items} title="Up for swap right now" />
      <CategoryLinks title="Swap by kind" />
      <Questions
        items={[
          {
            q: "Is there an item exchange app I can use?",
            a: "You're on one. Zwyp runs in the browser on your phone or computer, and you can add it to your home screen so it opens like any other app.",
          },
          {
            q: "What can I swap?",
            a: "Almost any physical thing you own. Not allowed: weapons, medicines, alcohol, tobacco, animals, fakes, gift cards, documents and services. The terms have the full list.",
          },
          {
            q: "Do both things have to be worth the same?",
            a: (
              <>
                No. A swap is fair when you&apos;re both happy with it. If you&apos;d like a starting point, read{" "}
                <Link href={GUIDES.value.path} className="font-semibold text-violet underline-offset-4 hover:underline">
                  how to value what you have
                </Link>
                .
              </>
            ),
          },
          {
            q: "Can I swap with someone in another city?",
            a: "You can see items from anywhere in India, but swaps are handed over in person and Zwyp doesn't do delivery. Someone in your own city is usually easiest.",
          },
          {
            q: "What if nobody has what I want?",
            a: "Leave \"what you'd like in return\" open and look at what people offer, or choose \"Swap or give away\" so people can also ask for it free.",
          },
        ]}
      />
    </ContentPage>
  );
}
