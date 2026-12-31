import { createClient } from "@/lib/supabase/server";
import { hasVerifiedPurchase } from "@/lib/reviews";
import {
  readReviewPhotoPaths,
  verifyReviewPhotoObjects,
} from "@/lib/reviewPhotosServer";

interface RouteContext {
  params: Promise<{ productId: string }>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function readReviewInput(value: unknown) {
  if (!isRecord(value)) return null;
  const { rating, title, comment } = value;
  if (
    typeof rating !== "number" ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5 ||
    (title !== undefined &&
      title !== null &&
      (typeof title !== "string" || title.length > 100)) ||
    (comment !== undefined &&
      comment !== null &&
      (typeof comment !== "string" || comment.length > 1000))
  ) {
    return null;
  }

  return {
    rating,
    title: typeof title === "string" && title.trim() ? title.trim() : null,
    comment:
      typeof comment === "string" && comment.trim() ? comment.trim() : null,
  };
}

export async function POST(request: Request, { params }: RouteContext) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError && authError.name !== "AuthSessionMissingError") {
    console.error("Unable to verify review author.", authError);
    return Response.json({ error: "Unable to verify your sign-in." }, { status: 500 });
  }
  if (!user) {
    return Response.json({ error: "Please sign in to write a review." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Choose a rating to submit your review." }, { status: 400 });
  }
  const input = readReviewInput(body);
  if (!input) {
    return Response.json(
      { error: "Choose a rating and keep the title and comment within their limits." },
      { status: 400 }
    );
  }
  const photoPaths = readReviewPhotoPaths(
    isRecord(body) ? body.photoPaths : undefined,
    user.id
  );
  if (!photoPaths) {
    return Response.json(
      { error: "Choose up to three photos from your own review uploads." },
      { status: 400 }
    );
  }
  try {
    if (!(await verifyReviewPhotoObjects(supabase, user.id, photoPaths))) {
      return Response.json(
        { error: "One or more review photos could not be found." },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("Unable to verify review photos.", error);
    return Response.json(
      { error: "Unable to verify review photos. Please try again." },
      { status: 500 }
    );
  }

  const { productId } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(productId)) {
    return Response.json({ error: "Product not found." }, { status: 404 });
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("first_name, full_name")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError) {
    console.error("Unable to load review author name.", profileError);
    return Response.json({ error: "Unable to submit your review." }, { status: 500 });
  }

  const reviewerName =
    profile?.first_name?.trim() ||
    user.user_metadata?.first_name?.trim?.() ||
    profile?.full_name?.trim().split(/\s+/)[0] ||
    user.email?.split("@")[0] ||
    "Bloom customer";
  let verifiedPurchase: boolean;
  try {
    verifiedPurchase = await hasVerifiedPurchase(user.id, productId);
  } catch (error) {
    console.error("Unable to verify product review purchase.", error);
    return Response.json(
      { error: "Unable to verify your purchase history. Please try again." },
      { status: 500 }
    );
  }

  const { data: review, error } = await supabase
    .from("reviews")
    .insert({
      product_id: productId,
      user_id: user.id,
      ...input,
      reviewer_name: reviewerName,
      photo_paths: photoPaths,
    })
    .select("*")
    .single();

  if (error) {
    if (error.code === "23505") {
      return Response.json(
        { error: "You already reviewed this product. Edit your existing review." },
        { status: 409 }
      );
    }
    console.error("Unable to save product review.", error);
    return Response.json({ error: "Unable to submit your review." }, { status: 500 });
  }

  return Response.json({
    review: {
      id: review.id,
      rating: review.rating,
      title: review.title,
      comment: review.comment,
      photoPaths: review.photo_paths,
      photoUrls: review.photo_paths.map(
        (path) =>
          supabase.storage.from("review-photos").getPublicUrl(path).data.publicUrl
      ),
      reviewerName: review.reviewer_name,
      createdAt: review.created_at,
      verifiedPurchase,
      isOwn: true,
    },
  });
}
