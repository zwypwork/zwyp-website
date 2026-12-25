"use client";

/* eslint-disable @next/next/no-img-element -- photos are sized by their own CDNs */
import { clsx } from "clsx";
import { useCallback, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { sizedPhoto } from "@/lib/media/photos";

type ListingPhotoProps = {
  src: string | null;
  alt: string;
  /** Rendered width in CSS pixels; the request is doubled for sharp screens. */
  width: number;
  /** Width / height. Omit to keep the photo's own shape. */
  ratio?: number;
  className?: string;
  priority?: boolean;
};

/**
 * An item photo cropped on its CDN. It fades in once loaded, over a soft
 * placeholder of the same shape, so the layout never jumps. The first ones on
 * a page just show, without waiting for scripts.
 */
export function ListingPhoto({ src, alt, width, ratio, className, priority }: ListingPhotoProps) {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  // A photo already in the browser cache may finish before React attaches onLoad.
  const watch = useCallback(
    (image: HTMLImageElement | null) => {
      if (image?.complete && image.naturalWidth > 0) setLoadedSrc(src);
    },
    [src],
  );

  if (!src) {
    return (
      <div className={clsx("grid place-items-center bg-mist text-lilac", className)} style={ratio ? { aspectRatio: ratio } : undefined}>
        <Icon name="image" className="size-9" />
      </div>
    );
  }
  const height = ratio ? width / ratio : undefined;
  return (
    <img
      ref={watch}
      src={sizedPhoto(src, width * 2, height ? height * 2 : undefined)}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      onLoad={() => setLoadedSrc(src)}
      data-loaded={loadedSrc === src ? "" : undefined}
      className={clsx("photo bg-mist object-cover", !priority && "photo-in", className)}
      style={ratio ? { aspectRatio: ratio } : undefined}
    />
  );
}
