const REVIEW_PHOTO_BUCKET = "review-photos";

export const REVIEW_PHOTO_LIMIT = 3;
export const REVIEW_PHOTO_MAX_BYTES = 2 * 1024 * 1024;
export const REVIEW_PHOTO_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export function getReviewPhotoPublicUrl(path: string): string {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) {
    throw new Error("Supabase is not configured for review photo display.");
  }

  const safePath = path
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
  return new URL(
    `/storage/v1/object/public/${REVIEW_PHOTO_BUCKET}/${safePath}`,
    supabaseUrl
  ).toString();
}

export function isOwnedReviewPhotoPath(
  path: string,
  userId: string
): boolean {
  return new RegExp(
    `^${userId}/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\\.(jpg|png|webp)$`,
    "i"
  ).test(path);
}
