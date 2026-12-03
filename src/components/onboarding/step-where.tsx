"use client";

import { useState } from "react";
import { LocationPicker } from "@/components/profile/location-picker";
import { updateProfileFields } from "@/lib/firebase/users";
import { useProfile, useSessionUser } from "@/stores/session-store";
import type { UserLocation } from "@/types/user";
import { StepFrame } from "./step-frame";

/** Step 2: where the member is based, used to find swaps nearby. */
export function StepWhere({ onDone, onBack }: { onDone: () => void; onBack: () => void }) {
  const user = useSessionUser();
  const profile = useProfile();
  const [location, setLocation] = useState<UserLocation | null>(profile?.location ?? null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    if (!user || !location) return;
    setSaving(true);
    setError(null);
    try {
      await updateProfileFields(user.uid, { location });
      onDone();
    } catch (cause) {
      console.error(cause);
      setError("Couldn't save your location. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <StepFrame
      title="Where do you swap?"
      description="Swaps happen in person, so we match you with people close by. Other members only see your area and city."
      error={error}
      canContinue={location !== null}
      saving={saving}
      onContinue={save}
      onBack={onBack}
    >
      <LocationPicker value={location} onChange={setLocation} />
    </StepFrame>
  );
}
