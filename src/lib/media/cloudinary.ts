/**
 * Unsigned uploads to Cloudinary. The upload preset (Cloudinary console →
 * Settings → Upload → Upload presets) must be "Unsigned" and should limit
 * formats to jpg, png and webp and the file size to 5 MB.
 */
const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

type UploadResult = { secure_url: string; public_id: string };

/** Uploads an image into `folder` and returns its HTTPS delivery URL. */
export async function uploadToCloudinary(image: Blob, folder: string): Promise<string> {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error("Cloudinary is not configured: set NEXT_PUBLIC_CLOUDINARY_* in .env.local");
  }

  const body = new FormData();
  body.append("file", image);
  body.append("upload_preset", UPLOAD_PRESET);
  body.append("folder", folder);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: "POST",
    body,
  });
  if (!response.ok) {
    throw new Error(`Cloudinary upload failed (${response.status}): ${await response.text()}`);
  }
  const result = (await response.json()) as UploadResult;
  return result.secure_url;
}

/**
 * Asks Cloudinary for a square crop at the given size, in the best format the
 * browser supports. Other URLs are returned unchanged.
 */
export function cloudinarySquare(url: string, size: number) {
  if (!url.includes("res.cloudinary.com")) return url;
  return url.replace("/image/upload/", `/image/upload/c_fill,g_face,w_${size},h_${size},f_auto,q_auto/`);
}
