"use client";

import { useState } from "react";
import { AvatarPicker } from "@/components/profile/avatar-picker";
import { TextField } from "@/components/ui/text-field";
import { firebase } from "@/lib/firebase/client";
import { uploadAvatar } from "@/lib/firebase/storage";
import { createProfile, updateProfileFields } from "@/lib/firebase/users";
import { useProfile, useSessionUser } from "@/stores/session-store";
import { StepFrame } from "./step-frame";

/** Step 1: name and photo. Creates the profile document on first save. */
export function StepYou({ onDone }: { onDone: () => void }) {
  const user = useSessionUser();
  const profile = useProfile();
  // currentUser reflects a name set during email sign-up, which the store may not have yet.
  const authName = firebase().auth.currentUser?.displayName ?? user?.displayName ?? "";
  const [name, setName] = useState(profile?.displayName || authName);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmed = name.trim().replace(/\s+/g, " ");
  const nameError =
    name.length > 0 && trimmed.length < 2
      ? "Use at least 2 characters."
      : trimmed.length > 40
        ? "Keep it under 40 characters."
        : undefined;

  async function save() {
    if (!user || saving || nameError || trimmed.length < 2) return;
    setSaving(true);
    setError(null);
    try {
      const photoUrl = file ? await uploadAvatar(user.uid, file) : (profile?.photoUrl ?? user.photoUrl ?? null);
      if (profile) {
        await updateProfileFields(user.uid, { displayName: trimmed, photoUrl });
      } else {
        await createProfile(user, { displayName: trimmed, photoUrl, bio: null });
      }
      onDone();
    } catch (cause) {
      console.error(cause);
      setError("Couldn't save your details. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <StepFrame
      title="Who's swapping?"
      description="This is how other people will see you when you offer or accept a swap."
      error={error}
      canContinue={trimmed.length >= 2 && !nameError}
      saving={saving}
      onContinue={save}
    >
      <div className="flex flex-col gap-7">
        <AvatarPicker name={trimmed} currentUrl={profile?.photoUrl ?? user?.photoUrl ?? null} file={file} onFileChange={setFile} />
        <TextField
          label="Your name"
          icon="user"
          autoComplete="name"
          value={name}
          maxLength={60}
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") save();
          }}
          error={nameError}
          hint="Your first name and last initial is enough."
        />
      </div>
    </StepFrame>
  );
}
