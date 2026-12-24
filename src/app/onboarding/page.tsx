import type { Metadata } from "next";
import { PRIVATE_PAGE } from "@/lib/seo/site";
import { OnboardingShell } from "@/components/onboarding/onboarding-flow";

export const metadata: Metadata = { ...PRIVATE_PAGE, title: "Set up your profile" };

export default function OnboardingPage() {
  return <OnboardingShell />;
}
