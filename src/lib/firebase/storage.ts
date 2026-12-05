import {
  connectStorageEmulator,
  deleteObject,
  getDownloadURL,
  getStorage,
  listAll,
  ref,
  uploadBytes,
  type FirebaseStorage,
} from "firebase/storage";
import { prepareAvatar } from "@/lib/utils/image";
import { firebase, usingEmulators } from "./client";

/*
 * Firebase Storage is not in use: profile photos go to Cloudinary (see
 * src/lib/media/avatars.ts) so the project can stay on the free Spark plan.
 * This module is kept for moving back once Storage is enabled again.
 */

let storage: FirebaseStorage | null = null;

function firebaseStorage() {
  if (storage) return storage;
  storage = getStorage(firebase().app);
  if (usingEmulators) connectStorageEmulator(storage, "127.0.0.1", 9199);
  return storage;
}

/**
 * Resizes and uploads a profile photo to `users/{uid}/avatar/`, removes any
 * previous photo, and returns the new download URL.
 */
export async function uploadAvatar(uid: string, file: File): Promise<string> {
  const folder = ref(firebaseStorage(), `users/${uid}/avatar`);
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
