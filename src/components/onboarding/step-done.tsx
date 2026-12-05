"use client";

import { motion, useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";
import { ARROW_BOTTOM, ARROW_TOP } from "@/components/brand/logo-mark";
import { Button } from "@/components/ui/button";
import { useOnboardingStore } from "@/stores/onboarding-store";
import { useProfile } from "@/stores/session-store";

/** Finish screen: the logo tile lands and its arrows trade places once. */
export function StepDone() {
  const router = useRouter();
  const profile = useProfile();
  const reduceMotion = useReducedMotion();
  const setJustCompleted = useOnboardingStore((state) => state.setJustCompleted);
  const firstName = profile?.displayName.split(" ")[0];

  function openProfile() {
    router.replace("/feed");
    setJustCompleted(false);
  }

  const arrowTransition = (delay: number) =>
    reduceMotion
      ? { duration: 0 }
      : { duration: 0.9, delay, times: [0, 0.45, 0.46, 1], ease: [0.65, 0, 0.35, 1] as const };

  return (
    <div className="flex flex-col items-start gap-8 pt-6 sm:pt-12">
      <motion.div
        initial={reduceMotion ? false : { scale: 0.4, rotate: -18, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
        className="grid size-28 place-items-center rounded-[30px] bg-violet shadow-lift"
      >
        <svg viewBox="0 0 100 100" className="size-20 overflow-hidden" aria-hidden>
          <g fill="none" stroke="#fff" strokeWidth="10.5" strokeLinecap="round" strokeLinejoin="round">
            <motion.path
              d={ARROW_TOP}
              animate={{ x: [0, 60, -60, 0], opacity: [1, 0, 0, 1] }}
              transition={arrowTransition(0.5)}
            />
            <motion.path
              d={ARROW_BOTTOM}
              animate={{ x: [0, -60, 60, 0], opacity: [1, 0, 0, 1] }}
              transition={arrowTransition(0.62)}
            />
          </g>
        </svg>
      </motion.div>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col gap-3"
      >
        <h1 className="font-display text-[2.4rem] leading-[1.08] text-ink-violet sm:text-[3rem]">
          You&apos;re in{firstName ? `, ${firstName}` : ""}.
        </h1>
        <p className="max-w-[46ch] text-pretty text-base leading-relaxed text-muted">
          Your profile is ready, and people near you can now see what you&apos;re after.
        </p>
      </motion.div>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="w-full sm:w-auto"
      >
        <Button block onClick={openProfile} className="sm:min-w-56">
          Browse items near you
        </Button>
      </motion.div>
    </div>
  );
}
