"use client";

import { clsx } from "clsx";
import Image from "next/image";
import { useState } from "react";
import { cloudinarySquare } from "@/lib/media/cloudinary";

type AvatarProps = {
  name: string;
  src?: string | null;
  className?: string;
  /** Rendered pixel size, used for the image request. */
  size?: number;
};

/**
 * Requests a photo sharp enough for the rendered size: Cloudinary photos are
 * cropped and resized on delivery, and Google account photos default to 96px.
 * Other URLs (local previews, Firebase Storage) are returned unchanged.
 */
function sizedPhotoUrl(src: string, size: number) {
  const pixels = Math.min(size * 2, 512);
  if (src.includes("googleusercontent.com")) return src.replace(/=s\d+(-c)?$/, "") + `=s${pixels}-c`;
  return cloudinarySquare(src, pixels);
}

/** Profile photo with an initials fallback, shaped as a soft squircle. */
export function Avatar({ name, src, className, size = 96 }: AvatarProps) {
  // Remember which URL failed, so a new photo gets a fresh attempt.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showPhoto = Boolean(src) && src !== failedSrc;

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <span
      className={clsx(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-[32%] bg-mist font-display text-violet",
        className,
      )}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {showPhoto ? (
        // Storage URLs are already resized on upload, so skip the optimiser.
        // Google photo URLs refuse requests that carry a referrer.
        <Image
          src={sizedPhotoUrl(src!, size)}
          alt={name}
          width={size}
          height={size}
          unoptimized
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(src ?? null)}
          className="size-full object-cover"
        />
      ) : (
        <span aria-hidden>{initials || "?"}</span>
      )}
    </span>
  );
}
