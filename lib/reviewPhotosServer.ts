import "server-only";

import { createClient } from "@/lib/supabase/server";
import {
  isOwnedReviewPhotoPath,
  REVIEW_PHOTO_LIMIT,
} from "@/lib/reviewPhotos";

type ReviewSupabaseClient = Awaited<ReturnType<typeof createClient>>;

export function readReviewPhotoPaths(
  value: unknown,
  userId: string
): string[] | null {
  if (value === undefined) return [];
  if (
    !Array.isArray(value) ||
    value.length > REVIEW_PHOTO_LIMIT ||
    !value.every(
      (path) => typeof path === "string" && isOwnedReviewPhotoPath(path, userId)
    ) ||
    new Set(value).size !== value.length
  ) {
    return null;
  }

  return value;
}

export async function verifyReviewPhotoObjects(
  supabase: ReviewSupabaseClient,
  userId: string,
  paths: string[]
): Promise<boolean> {
  for (const path of paths) {
    const fileName = path.slice(userId.length + 1);
    const { data, error } = await supabase.storage
      .from("review-photos")
      .list(userId, { limit: 100, search: fileName });

    if (error) {
      throw new Error(`Unable to verify review photo: ${error.message}`);
    }
    if (!data.some((file) => file.name === fileName)) return false;
  }

  return true;
}
