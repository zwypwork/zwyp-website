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
          <div className="page flex flex-1 flex-col">
          <main className="shell flex-1 pt-(--main-top) pb-[calc(7.5rem+env(safe-area-inset-bottom))] [--main-top:1.25rem] sm:[--main-top:2rem] lg:pb-20">
            {children}
          </main>
          </div>
        </div>
      </MarketProvider>
    </AppGate>
  );
}
