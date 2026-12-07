import { AppHeader } from "@/components/app/app-header";
import { MarketProvider } from "@/components/market/market-provider";
import { SessionGate } from "@/components/session/session-gate";

/** Shell for screens that need a signed-in member with a finished profile. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionGate allow={["ready"]} renderHidden>
      <MarketProvider>
        <div className="flex min-h-dvh flex-col">
          <AppHeader />
          <main className="shell flex-1 pt-8 pb-[calc(7.5rem+env(safe-area-inset-bottom))] sm:pt-10 lg:pb-20">
            {children}
          </main>
        </div>
      </MarketProvider>
    </SessionGate>
  );
}
