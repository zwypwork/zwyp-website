/**
 * Slug rule shared with the Flutter app (`lib/core/utils/slug.dart`).
 * Changing it changes stored location IDs, so keep both implementations identical.
 */
export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
