import { TradeBoard } from "@/components/auth/trade-board";
import { SessionGate } from "@/components/session/session-gate";

/** Split layout for sign-in screens: brand board on one side, the form on the other. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionGate allow={["signedOut"]} renderHidden>
      <div className="min-h-dvh lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <TradeBoard />
        <main className="relative z-10 -mt-8 rounded-t-(--radius-panel) bg-paper px-5 lg:bg-transparent pt-9 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:px-10 lg:mt-0 lg:flex lg:items-center lg:justify-center lg:rounded-none lg:py-16">
          <div className="mx-auto w-full max-w-[420px] lg:max-w-[480px] lg:rounded-[20px] lg:bg-white/85 lg:p-10 lg:shadow-card lg:ring-1 lg:ring-white lg:backdrop-blur-md">{children}</div>
        </main>
      </div>
    </SessionGate>
  );
}
