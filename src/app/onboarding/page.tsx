import type { Metadata } from "next";
import { OnboardingShell } from "@/components/onboarding/onboarding-flow";

export const metadata: Metadata = { title: "Set up your profile" };

export default function OnboardingPage() {
  return <OnboardingShell />;
}
