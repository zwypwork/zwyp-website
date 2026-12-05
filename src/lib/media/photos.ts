/**
 * Delivery URLs sized for where a photo is shown. Cloudinary and Unsplash both
 * crop and convert on their CDNs, so the Next.js optimiser is not needed.
 */
export function sizedPhoto(src: string, width: number, height?: number) {
  const w = Math.round(width);
  const h = height ? Math.round(height) : undefined;
  if (src.includes("res.cloudinary.com")) {
    const crop = h ? `c_fill,g_auto,w_${w},h_${h}` : `c_limit,w_${w}`;
    return src.replace("/image/upload/", `/image/upload/${crop},f_auto,q_auto/`);
  }
  if (src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    url.searchParams.set("auto", "format");
    url.searchParams.set("fit", "crop");
    url.searchParams.set("w", String(w));
    if (h) url.searchParams.set("h", String(h));
    url.searchParams.set("q", "70");
    return url.toString();
  }
  return src;
}
