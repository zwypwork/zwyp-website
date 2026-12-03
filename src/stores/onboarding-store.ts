import { create } from "zustand";

/**
 * Set the moment onboarding completes, so the onboarding route can show its
 * finish screen even though the session status has already become "ready".
 */
type OnboardingState = {
  justCompleted: boolean;
  setJustCompleted: (value: boolean) => void;
};

export const useOnboardingStore = create<OnboardingState>()((set) => ({
  justCompleted: false,
  setJustCompleted: (justCompleted) => set({ justCompleted }),
}));
