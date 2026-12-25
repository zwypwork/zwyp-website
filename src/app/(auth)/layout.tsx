import { TradeBoard } from "@/components/auth/trade-board";
import { SessionGate } from "@/components/session/session-gate";

/** Split layout for sign-in screens: brand board on one side, the form on the other. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionGate allow={["signedOut"]} renderHidden>
      <div className="min-h-dvh lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <TradeBoard />
        <main className="relative px-5 pt-7 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:px-10 lg:flex lg:items-center lg:justify-center lg:py-16">
          <div className="mx-auto w-full max-w-[420px] lg:max-w-[440px] lg:shadow-card">{children}</div>
        </main>
      </div>
    </SessionGate>
  );
}
