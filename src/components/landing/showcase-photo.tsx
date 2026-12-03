"use client";

import Image, { type ImageLoader } from "next/image";
import { clsx } from "clsx";
import type { ShowcaseItem } from "@/lib/data/showcase";

/** Resizes through the Unsplash image CDN instead of the Next.js optimizer. */
const unsplashLoader: ImageLoader = ({ src, width, quality }) =>
  `https://images.unsplash.com/${src}?auto=format&fit=crop&w=${width}&q=${quality ?? 70}`;

type ShowcasePhotoProps = {
  item: ShowcaseItem;
  sizes: string;
  priority?: boolean;
  className?: string;
};

/** An item photo filling its parent, which must be positioned and sized. */
export function ShowcasePhoto({ item, sizes, priority, className }: ShowcasePhotoProps) {
  return (
    <Image
      loader={unsplashLoader}
      src={item.photo}
      alt={item.alt}
      fill
      sizes={sizes}
      priority={priority}
      className={clsx("object-cover", className)}
    />
  );
}
