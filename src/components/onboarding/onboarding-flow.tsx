"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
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
    <div className="mx-auto flex min-h-dvh w-full max-w-[600px] flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-8">
      {/* The finish screen carries its own large mark, so the header steps aside. */}
      {!done && (
        <header className="flex items-center justify-between py-2">
          <LogoMark className="size-9" title="Zwyp" />
          <Link
            href="/dashboard"
            onClick={clearReturnTo}
            className="rounded-full px-4 py-2 text-sm font-semibold text-violet transition-colors hover:bg-mist"
          >
            Not now
          </Link>
        </header>
      )}

      {!done && (
        <div className="mt-6 sm:mt-10">
          <ProgressTrack steps={STEP_LABELS} current={step} />
        </div>
      )}

      <main className="relative mt-8 mb-8 flex-1 rounded-[18px] bg-white/80 p-5 pb-8 shadow-card ring-1 ring-white backdrop-blur-md sm:mt-12 sm:p-8">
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
