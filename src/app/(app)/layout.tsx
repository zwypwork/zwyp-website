import { AppGate, ShellHeader } from "@/components/app/app-gate";
import { MarketProvider } from "@/components/market/market-provider";
import { PRIVATE_PAGE } from "@/lib/seo/site";

export const metadata = PRIVATE_PAGE;

/** Shell for signed-in screens, and Community, which visitors can read. Members who haven't finished setup can use it too; actions that need a full profile check for themselves. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppGate>
      <MarketProvider>
        <div className="flex min-h-dvh flex-col">
          <ShellHeader />
          <main className="shell flex-1 pt-8 pb-[calc(7.5rem+env(safe-area-inset-bottom))] sm:pt-10 lg:pb-20">
            {children}
          </main>
        </div>
      </MarketProvider>
    </AppGate>
  );
}
