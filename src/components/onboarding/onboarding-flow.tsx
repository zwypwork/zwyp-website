"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Lights } from "@/components/season/season";
import { Valance } from "@/components/brand/stall";
import { LogoMark } from "@/components/brand/logo-mark";
import { SessionGate } from "@/components/session/session-gate";
import { clearReturnTo } from "@/lib/navigation/return-to";
import { useOnboardingStore } from "@/stores/onboarding-store";
import { useProfile } from "@/stores/session-store";
import type { UserProfile } from "@/types/user";
import { ProgressTrack } from "./progress-track";
import { StepDone } from "./step-done";
import { StepWants } from "./step-wants";
import { StepWhere } from "./step-where";
import { StepYou } from "./step-you";

const STEP_LABELS = ["You", "Where", "Wants"];

/** Resumes where the member left off if they return part-way through. */
function firstIncompleteStep(profile: UserProfile | null) {
  // Everyone starts with a starter profile, so begin by checking the name and photo.
  if (!profile?.location) return 0;
  return 2;
}

export function OnboardingShell() {
  const justCompleted = useOnboardingStore((state) => state.justCompleted);
  // Leaving the screen ends the finish moment, so a later visit is guarded again.
  useEffect(() => () => useOnboardingStore.getState().setJustCompleted(false), []);
  return (
    <SessionGate allow={justCompleted ? ["onboarding", "ready"] : ["onboarding"]}>
      <OnboardingFlow />
    </SessionGate>
  );
}

function OnboardingFlow() {
  const profile = useProfile();
  const [step, setStep] = useState(() => firstIncompleteStep(profile));
  const [direction, setDirection] = useState(1);

  function move(to: number) {
    setDirection(to > step ? 1 : -1);
    setStep(to);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const done = step >= STEP_LABELS.length;

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="stall tone-violet">
        <Lights />
        <div className="stall-top pt-[max(0.75rem,env(safe-area-inset-top))] pb-4">
          <div className="mx-auto w-full max-w-[600px] px-5 sm:px-8">
      {/* The finish screen carries its own large mark, so the header steps aside. */}
      {!done && (
        <header className="flex items-center justify-between py-2">
          <LogoMark className="size-9" title="Zwyp" />
          <Link
            href="/dashboard"
            onClick={clearReturnTo}
            className="rounded-xl px-4 py-2.5 text-[15px] font-semibold transition-colors hover:bg-white/15"
          >
            Not now
          </Link>
        </header>
      )}

      {!done && (
        <div className="mt-3 sm:mt-5">
          <ProgressTrack steps={STEP_LABELS} current={step} />
        </div>
      )}

          </div>
        </div>
        <Valance />
      </div>

      <main className="mx-auto w-full max-w-[600px] flex-1 px-5 pt-7 pb-8 sm:px-8 sm:pt-10">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            initial={{ opacity: 0, x: direction * 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -28 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {step === 0 && <StepYou onDone={() => move(1)} />}
            {step === 1 && <StepWhere onDone={() => move(2)} onBack={() => move(0)} />}
            {step === 2 && <StepWants onDone={() => move(3)} onBack={() => move(1)} />}
            {done && <StepDone />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
