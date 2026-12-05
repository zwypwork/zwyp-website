/* eslint-disable @next/next/no-img-element -- photos are sized by their own CDNs */
import { clsx } from "clsx";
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

/** An item photo cropped on its CDN, with a plain placeholder when missing. */
export function ListingPhoto({ src, alt, width, ratio, className, priority }: ListingPhotoProps) {
  if (!src) {
    return (
      <div className={clsx("grid place-items-center bg-mist text-lilac", className)} style={ratio ? { aspectRatio: ratio } : undefined}>
        <Icon name="image" className="size-8" />
      </div>
    );
  }
  const height = ratio ? width / ratio : undefined;
  return (
    <img
      src={sizedPhoto(src, width * 2, height ? height * 2 : undefined)}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={clsx("bg-mist object-cover", className)}
      style={ratio ? { aspectRatio: ratio } : undefined}
    />
  );
}
