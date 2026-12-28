import { LookMenu } from "@/components/app/look-menu";
import { TabBar, TopNav, type Tab } from "@/components/app/tab-bar";
import { Wordmark } from "@/components/brand/wordmark";
import { HeaderActions } from "@/components/landing/session-actions";

const ITEMS: Tab = { href: "/", label: "Items", icon: "tag", tone: "violet" };
const FREE: Tab = { href: "/give-away", label: "Free", icon: "gift", tone: "leaf" };
const COMMUNITY: Tab = { href: "/community", label: "Community", icon: "people", tone: "sky" };
const HOW: Tab = { href: "/how-it-works", label: "How it works", icon: "swap", tone: "ink" };
const SWAP: Tab = { href: "/swap", label: "Swap", icon: "swap", tone: "violet" };

/** Header for pages anyone can open, with a tab bar on small screens. */
export function SiteHeader() {
  return (
    <>
      <header className="sticky top-0 z-30 bg-card pt-[env(safe-area-inset-top)]">
        <div className="shell flex h-15 items-center justify-between gap-1 sm:gap-4 lg:h-16">
          <Wordmark inBar className="text-heading" />
          <TopNav tabs={[SWAP, FREE, { ...HOW, icon: "handshake" }, COMMUNITY]} />
          <div className="flex items-center gap-1 sm:gap-2">
            <LookMenu />
            <HeaderActions />
          </div>
        </div>
      </header>
      <TabBar tabs={[ITEMS, FREE, COMMUNITY, { ...HOW, label: "Guide" }]} action={{ href: "/listings/new", label: "List an item" }} />
    </>
  );
}
