"use client";

/* eslint-disable @next/next/no-img-element -- local previews and CDN-sized photos */
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { ApiError } from "@/lib/firebase/api";
import { uploadToCloudinary } from "@/lib/media/cloudinary";
import { sizedPhoto } from "@/lib/media/photos";
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES, prepareListingPhoto } from "@/lib/utils/image";

export type PickedPhoto = { key: string; url: string | null; file: File | null };

export const pickedFrom = (urls: string[]): PickedPhoto[] => urls.map((url) => ({ key: url, url, file: null }));

/** Uploads the new ones to `zwyp/{folder}/{uid}` and returns every address, in order. */
export async function uploadPhotos(photos: PickedPhoto[], folder: string, uid: string) {
  const urls: string[] = [];
  for (const photo of photos) {
    if (photo.url) {
      urls.push(photo.url);
      continue;
    }
    try {
      urls.push(await uploadToCloudinary(await prepareListingPhoto(photo.file!), `zwyp/${folder}/${uid}`));
    } catch (error) {
      console.error("Photo not uploaded", error);
      throw new ApiError("A photo didn't upload. Try again, or use another photo.");
    }
  }
  return urls;
}

type PhotoPickerProps = { label: string; hint?: string; max: number; photos: PickedPhoto[]; onChange: (photos: PickedPhoto[]) => void; error?: string };

/** Chooses photos and shows them before they are uploaded. */
export function PhotoPicker({ label, hint, max, photos, onChange, error }: PhotoPickerProps) {
  const input = useRef<HTMLInputElement>(null);
  const [rejected, setRejected] = useState(false);
  const made = useRef(new Set<string>());
  useEffect(() => {
    const created = made.current;
    return () => created.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  function add(files: FileList | null) {
    const chosen = Array.from(files ?? []).slice(0, max - photos.length);
    const good = chosen.filter((file) => ACCEPTED_IMAGE_TYPES.includes(file.type) && file.size <= MAX_IMAGE_BYTES);
    setRejected(good.length < chosen.length);
    onChange([
      ...photos,
      ...good.map((file) => {
        const key = URL.createObjectURL(file);
        made.current.add(key);
        return { key, url: null, file };
      }),
    ]);
  }

  const message = rejected ? "Use JPG, PNG or WebP photos under 10 MB." : error;
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1.5 text-sm font-medium text-ink">{label}</legend>
      {hint && <p className="-mt-1 text-[13px] text-muted">{hint}</p>}
      <div className="flex flex-wrap gap-3">
        {photos.map((photo, index) => (
          <div key={photo.key} className="relative size-24 overflow-hidden rounded-xl bg-mist">
            <img src={photo.url ? sizedPhoto(photo.url, 200, 200) : photo.key} alt={`Photo ${index + 1}`} className="size-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(photos.filter((item) => item.key !== photo.key))}
              aria-label={`Remove photo ${index + 1}`}
              className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-full bg-ink-violet/70 text-white hover:bg-ink-violet"
            >
              <Icon name="close" className="size-4" />
            </button>
          </div>
        ))}
        {photos.length < max && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            className="flex size-24 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-edge text-[13px] font-semibold text-link hover:bg-mist/60"
          >
            <Icon name="camera" />
            Add photo
          </button>
        )}
      </div>
      <input
        ref={input}
        type="file"
        hidden
        multiple={max > 1}
        accept={ACCEPTED_IMAGE_TYPES.join(",")}
        onChange={(event) => {
          add(event.target.files);
          event.target.value = "";
        }}
      />
      {message && <p className="text-[13px] text-danger">{message}</p>}
    </fieldset>
  );
}
