import { deleteObject, getDownloadURL, listAll, ref, uploadBytes } from "firebase/storage";
import { prepareAvatar } from "@/lib/utils/image";
import { firebase } from "./client";

/**
 * Resizes and uploads a profile photo to `users/{uid}/avatar/`, removes any
 * previous photo, and returns the new download URL.
 */
export async function uploadAvatar(uid: string, file: File): Promise<string> {
  const { storage } = firebase();
  const folder = ref(storage, `users/${uid}/avatar`);
  const image = await prepareAvatar(file);
  const target = ref(folder, `avatar-${Date.now()}.${image.extension}`);

  await uploadBytes(target, image.blob, {
    contentType: image.blob.type,
    cacheControl: "public, max-age=31536000",
  });
  const url = await getDownloadURL(target);

  // Clean up older photos; a failure here must not fail the upload.
  try {
    const existing = await listAll(folder);
    await Promise.all(
      existing.items.filter((item) => item.fullPath !== target.fullPath).map((item) => deleteObject(item)),
    );
  } catch {
    // Old files are harmless; they are overwritten logically by the new URL.
  }

  return url;
}
