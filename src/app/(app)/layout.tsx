import { AppHeader } from "@/components/app/app-header";
import { AlertToast } from "@/components/market/alert-toast";
import { MarketProvider } from "@/components/market/market-provider";
import { SessionGate } from "@/components/session/session-gate";
import { PRIVATE_PAGE } from "@/lib/seo/site";
import { MEMBER_STATUSES } from "@/stores/session-store";

export const metadata = PRIVATE_PAGE;

/** Shell for signed-in screens. Members who haven't finished setup can use it too; actions that need a full profile check for themselves. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionGate allow={MEMBER_STATUSES} renderHidden>
      <MarketProvider>
        <div className="flex min-h-dvh flex-col">
          <AppHeader />
          <AlertToast />
          <main className="shell flex-1 pt-8 pb-[calc(7.5rem+env(safe-area-inset-bottom))] sm:pt-10 lg:pb-20">
            {children}
          </main>
        </div>
      </MarketProvider>
    </SessionGate>
  );
}
