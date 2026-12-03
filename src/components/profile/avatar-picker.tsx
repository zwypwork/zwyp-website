"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useRef, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { Avatar } from "@/components/ui/avatar";
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/utils/image";

type AvatarPickerProps = {
  name: string;
  /** Current saved photo, shown until a new file is picked. */
  currentUrl: string | null;
  file: File | null;
  onFileChange: (file: File | null) => void;
};

/** Profile photo picker with a live preview. The file is uploaded by the caller on save. */
export function AvatarPicker({ name, currentUrl, file, onFileChange }: AvatarPickerProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ file: File; url: string } | null>(null);
  // Only show a preview that belongs to the current file (the parent may reset it).
  const previewUrl = file && preview?.file === file ? preview.url : null;

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0];
    event.target.value = "";
    if (!picked) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(picked.type)) {
      setError("Use a JPG, PNG or WebP photo.");
      return;
    }
    if (picked.size > MAX_IMAGE_BYTES) {
      setError("Use a photo under 10 MB.");
      return;
    }
    setError(null);
    // Release the previous preview before replacing it.
    if (preview) URL.revokeObjectURL(preview.url);
    setPreview({ file: picked, url: URL.createObjectURL(picked) });
    onFileChange(picked);
  }

  const shown = previewUrl ?? currentUrl;

  return (
    <div className="flex items-center gap-5">
      <div className="relative">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={shown ?? "empty"}
            initial={{ scale: 0.85, opacity: 0, rotate: -6 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
          >
            <Avatar name={name || "?"} src={shown} size={96} />
          </motion.div>
        </AnimatePresence>
        <label
          htmlFor={inputId}
          className="absolute -right-1.5 -bottom-1.5 grid size-9 cursor-pointer place-items-center rounded-full bg-violet text-white shadow-press ring-4 ring-paper transition-colors hover:bg-spark"
        >
          <Icon name="camera" className="size-[18px]" />
          <span className="sr-only">Choose a profile photo</span>
        </label>
      </div>

      <div className="flex min-w-0 flex-col gap-1">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-fit text-[15px] font-semibold text-violet underline-offset-4 hover:underline"
        >
          {shown ? "Change photo" : "Add a photo"}
        </button>
        {error ? (
          <p role="alert" className="text-[13px] text-danger">
            {error}
          </p>
        ) : (
          <p className="text-[13px] leading-snug text-muted">A clear face helps people trust a swap.</p>
        )}
      </div>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES.join(",")}
        onChange={handleChange}
        className="sr-only"
      />
    </div>
  );
}
