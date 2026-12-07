"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { TextField } from "@/components/ui/text-field";
import { uploadAvatar } from "@/lib/media/avatars";
import { updateProfileFields } from "@/lib/firebase/users";
import { useProfile, useSessionUser } from "@/stores/session-store";
import type { UserLocation, UserProfile, UserWants } from "@/types/user";
import { AvatarPicker } from "./avatar-picker";
import { LocationPicker } from "./location-picker";
import { hasWants, WantsPicker } from "./wants-picker";

const BIO_LIMIT = 160;

export function ProfileEditor() {
  const profile = useProfile();
  if (!profile) return null;
  return <EditorForm profile={profile} />;
}

function EditorForm({ profile }: { profile: UserProfile }) {
  const router = useRouter();
  const user = useSessionUser();
  const [name, setName] = useState(profile.displayName);
  const [bio, setBio] = useState(profile.bio ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [location, setLocation] = useState<UserLocation | null>(profile.location);
  const [wants, setWants] = useState<UserWants>(profile.wants);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmedName = name.trim().replace(/\s+/g, " ");
  const trimmedBio = bio.trim();
  const nameError =
    trimmedName.length < 2 ? "Use at least 2 characters." : trimmedName.length > 40 ? "Keep it under 40 characters." : undefined;

  const dirty =
    file !== null ||
    trimmedName !== profile.displayName ||
    trimmedBio !== (profile.bio ?? "") ||
    JSON.stringify(location) !== JSON.stringify(profile.location) ||
    JSON.stringify(wants) !== JSON.stringify(profile.wants);

  const valid = !nameError && location !== null && hasWants(wants) && trimmedBio.length <= BIO_LIMIT;

  async function save() {
    if (!user || !valid || saving) return;
    setSaving(true);
    setError(null);
    try {
      const photoUrl = file ? await uploadAvatar(user.uid, file) : profile.photoUrl;
      await updateProfileFields(user.uid, {
        displayName: trimmedName,
        bio: trimmedBio || null,
        photoUrl,
        location,
        wants,
      });
      router.push("/profile");
    } catch (cause) {
      console.error(cause);
      setError("Couldn't save your changes. Check your connection and try again.");
      setSaving(false);
    }
  }

  return (
    <div className="surface rounded-[28px] p-5 ring-1 ring-white sm:p-7 mx-auto flex w-full max-w-[680px] flex-col gap-12 sm:p-10">
      <div className="flex flex-col gap-4">
        <Link
          href="/profile"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted hover:text-violet"
        >
          <Icon name="arrowLeft" className="size-4" />
          Back to profile
        </Link>
        <h1 className="font-display text-[2.4rem] leading-[1.08] text-ink-violet">Edit profile</h1>
      </div>

      <Section title="About you">
        <AvatarPicker name={trimmedName} currentUrl={profile.photoUrl} file={file} onFileChange={setFile} />
        <TextField
          label="Your name"
          icon="user"
          autoComplete="name"
          value={name}
          maxLength={60}
          onChange={(event) => setName(event.target.value)}
          error={nameError}
        />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="bio" className="text-sm font-medium text-ink">
            A line about you <span className="font-normal text-muted">(optional)</span>
          </label>
          <textarea
            id="bio"
            rows={3}
            value={bio}
            maxLength={BIO_LIMIT + 40}
            onChange={(event) => setBio(event.target.value)}
            placeholder="Weekend cyclist, clearing out the spare room."
            className="resize-none rounded-(--radius-field) bg-white px-4 py-3 text-[15px] leading-relaxed ring-1 ring-line outline-none ring-inset placeholder:text-muted/70 hover:ring-lilac focus:ring-2 focus:ring-spark"
          />
          <p className={trimmedBio.length > BIO_LIMIT ? "text-[13px] text-danger" : "text-[13px] text-muted"}>
            {trimmedBio.length}/{BIO_LIMIT}
          </p>
        </div>
      </Section>

      <Section title="Where you swap">
        <LocationPicker value={location} onChange={setLocation} />
      </Section>

      <Section title="What you're after" id="wants">
        <WantsPicker value={wants} onChange={setWants} />
        {!hasWants(wants) && <p className="text-[13px] text-danger">Pick at least one category or item.</p>}
      </Section>

      <AnimatePresence>
        {dirty && (
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 28 }}
            className="sticky bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 flex flex-col gap-3 rounded-(--radius-panel) bg-ink-violet p-3 shadow-lift"
          >
            <FormAlert message={error} />
            <div className="flex items-center gap-3">
              <p className="flex-1 pl-3 text-sm text-lilac">You have unsaved changes.</p>
              <Button variant="inverse" size="sm" onClick={save} loading={saving} loadingLabel="Saving" disabled={!valid}>
                Save changes
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Section({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-label={title} className="flex scroll-mt-24 flex-col gap-6">
      <h2 className="font-display text-[1.6rem] text-ink-violet">{title}</h2>
      {children}
    </section>
  );
}
