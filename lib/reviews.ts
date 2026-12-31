import "server-only";

import type { ReviewRecord } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getReviewPhotoPublicUrl } from "@/lib/reviewPhotos";

export interface ProductReviewView {
  id: string;
  rating: number;
  title: string | null;
  comment: string | null;
  photoPaths: string[];
  photoUrls: string[];
  reviewerName: string;
  createdAt: string;
  verifiedPurchase: boolean;
  isOwn: boolean;
}

export interface ProductReviewsData {
  reviews: ProductReviewView[];
  averageRating: number;
  ratingCounts: Record<number, number>;
  currentUserId: string | null;
}

function mapReview(
  review: ReviewRecord,
  verifiedUsers: Set<string>,
  currentUserId: string | null
): ProductReviewView {
  return {
    id: review.id,
    rating: review.rating,
    title: review.title,
    comment: review.comment,
    photoPaths: review.photo_paths ?? [],
    photoUrls: (review.photo_paths ?? []).map(getReviewPhotoPublicUrl),
    reviewerName: review.reviewer_name,
    createdAt: review.created_at,
    verifiedPurchase: verifiedUsers.has(review.user_id),
    isOwn: review.user_id === currentUserId,
  };
}

export async function hasVerifiedPurchase(
  userId: string,
  productId: string
): Promise<boolean> {
  const serviceClient = createServiceClient();
  const { data: orderItems, error: itemsError } = await serviceClient
    .from("order_items")
    .select("order_id")
    .eq("product_id", productId);
  if (itemsError) {
    throw new Error(`Unable to verify review purchases: ${itemsError.message}`);
  }
  if (orderItems.length === 0) return false;

  const { count, error: ordersError } = await serviceClient
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .in(
      "id",
      [...new Set(orderItems.map((item) => item.order_id))]
    )
    .neq("status", "cancelled");
  if (ordersError) {
    throw new Error(`Unable to verify review purchases: ${ordersError.message}`);
  }
  return (count ?? 0) > 0;
}

export async function getProductReviews(
  productId: string
): Promise<ProductReviewsData> {
  const supabase = await createClient();
  const [
    {
      data: { user },
      error: authError,
    },
    { data: reviews, error: reviewsError },
  ] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from("reviews")
      .select("*")
      .eq("product_id", productId)
      .order("created_at", { ascending: false }),
  ]);

  if (authError && authError.name !== "AuthSessionMissingError") {
    throw new Error(`Unable to verify the signed-in user: ${authError.message}`);
  }
  if (reviewsError) {
    throw new Error(`Unable to load product reviews: ${reviewsError.message}`);
  }

  const serviceClient = createServiceClient();
  const { data: orderItems, error: itemsError } = await serviceClient
    .from("order_items")
    .select("order_id")
    .eq("product_id", productId);
  if (itemsError) {
    throw new Error(`Unable to verify review purchases: ${itemsError.message}`);
  }

  const orderIds = [...new Set(orderItems.map((item) => item.order_id))];
  let verifiedUsers = new Set<string>();
  if (orderIds.length > 0) {
    const { data: orders, error: ordersError } = await serviceClient
      .from("orders")
      .select("user_id")
      .in("id", orderIds)
      .neq("status", "cancelled");
    if (ordersError) {
      throw new Error(`Unable to verify review purchases: ${ordersError.message}`);
    }
    verifiedUsers = new Set(orders.map((order) => order.user_id));
  }

  const ratingCounts: Record<number, number> = {
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  };
  for (const review of reviews) ratingCounts[review.rating] += 1;

  const ratingTotal = reviews.reduce((total, review) => total + review.rating, 0);
  return {
    reviews: reviews.map((review) =>
      mapReview(review, verifiedUsers, user?.id ?? null)
    ),
    averageRating: reviews.length > 0 ? ratingTotal / reviews.length : 0,
    ratingCounts,
    currentUserId: user?.id ?? null,
  };
}
