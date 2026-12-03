"use client";

import { useState } from "react";
import { hasWants, WantsPicker } from "@/components/profile/wants-picker";
import { completeOnboarding, updateProfileFields } from "@/lib/firebase/users";
import { useOnboardingStore } from "@/stores/onboarding-store";
import { useProfile, useSessionUser } from "@/stores/session-store";
import type { UserWants } from "@/types/user";
import { StepFrame } from "./step-frame";

/** Step 3: what the member is looking for. Saving here completes onboarding. */
export function StepWants({ onDone, onBack }: { onDone: () => void; onBack: () => void }) {
  const user = useSessionUser();
  const profile = useProfile();
  const setJustCompleted = useOnboardingStore((state) => state.setJustCompleted);
  const [wants, setWants] = useState<UserWants>(profile?.wants ?? { categoryIds: [], keywords: [] });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    if (!user || !hasWants(wants)) return;
    setSaving(true);
    setError(null);
    try {
      await updateProfileFields(user.uid, { wants });
      // Flag first so the route keeps showing onboarding when the status flips to "ready".
      setJustCompleted(true);
      await completeOnboarding(user.uid);
      onDone();
    } catch (cause) {
      console.error(cause);
      setJustCompleted(false);
      setError("Couldn't save what you're after. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <StepFrame
      title="What would you swap for?"
      description="Pick a few categories, and name anything specific. We'll use this to show you people who have it."
      error={error}
      continueLabel="Finish"
      canContinue={hasWants(wants)}
      saving={saving}
      onContinue={save}
      onBack={onBack}
    >
      <WantsPicker value={wants} onChange={setWants} />
    </StepFrame>
  );
}
