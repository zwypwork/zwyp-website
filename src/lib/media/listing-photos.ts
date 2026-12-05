import { prepareListingPhoto } from "@/lib/utils/image";
import { uploadToCloudinary } from "./cloudinary";

/** Resizes and uploads one listing photo to `zwyp/listings/{uid}`; returns its URL. */
export async function uploadListingPhoto(uid: string, file: File) {
  const blob = await prepareListingPhoto(file);
  return uploadToCloudinary(blob, `zwyp/listings/${uid}`);
}
