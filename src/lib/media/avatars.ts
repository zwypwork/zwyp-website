import { prepareAvatar } from "@/lib/utils/image";
import { uploadToCloudinary } from "./cloudinary";

/*
 * Profile photos are stored on Cloudinary for now, so the Firebase project can
 * stay on the free Spark plan. To move back to Firebase Storage, replace the
 * function below with:
 *
 *   export { uploadAvatar } from "@/lib/firebase/storage";
 *
 * Existing photo URLs keep working either way; photoUrl in Firestore is a
 * plain HTTPS URL.
 */

/**
 * Resizes a profile photo to 512px and uploads it to
 * `zwyp/users/{uid}/avatar` on Cloudinary. Returns the new photo URL.
 */
export async function uploadAvatar(uid: string, file: File): Promise<string> {
  const image = await prepareAvatar(file);
  return uploadToCloudinary(image.blob, `zwyp/users/${uid}/avatar`);
}
