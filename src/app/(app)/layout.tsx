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
          <main className="mx-auto w-full max-w-6xl flex-1 px-5 pt-8 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-8 sm:pt-12 md:pb-16">
            {children}
          </main>
        </div>
      </MarketProvider>
    </SessionGate>
  );
}
