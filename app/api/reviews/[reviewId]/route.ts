import { createClient } from "@/lib/supabase/server";

interface RouteContext {
  params: Promise<{ reviewId: string }>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );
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

async function getReviewOwner(
  supabase: Awaited<ReturnType<typeof createClient>>,
  reviewId: string,
  userId: string
) {
  const { data, error } = await supabase
    .from("reviews")
    .select("id, user_id")
    .eq("id", reviewId)
    .maybeSingle();
  if (error) throw new Error(`Unable to check review ownership: ${error.message}`);
  if (!data || data.user_id !== userId) return false;
  return true;
}

async function getAuthenticatedUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error && error.name !== "AuthSessionMissingError") {
    console.error("Unable to verify review author.", error);
    return { supabase, user: null, failed: true };
  }
  return { supabase, user, failed: false };
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const { supabase, user, failed } = await getAuthenticatedUser();
  if (failed) {
    return Response.json({ error: "Unable to verify your sign-in." }, { status: 500 });
  }
  if (!user) {
    return Response.json({ error: "Please sign in to edit your review." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Choose a rating to save your review." }, { status: 400 });
  }
  const input = readReviewInput(body);
  if (!input) {
    return Response.json(
      { error: "Choose a rating and keep the title and comment within their limits." },
      { status: 400 }
    );
  }

  const { reviewId } = await params;
  if (!isUuid(reviewId)) {
    return Response.json({ error: "Review not found." }, { status: 404 });
  }
  try {
    if (!(await getReviewOwner(supabase, reviewId, user.id))) {
      return Response.json({ error: "Review not found." }, { status: 404 });
    }
    const { data, error } = await supabase
      .from("reviews")
      .update(input)
      .eq("id", reviewId)
      .eq("user_id", user.id)
      .select("*")
      .maybeSingle();
    if (error) {
      console.error("Unable to update product review.", error);
      return Response.json({ error: "Unable to save your review." }, { status: 500 });
    }
    if (!data) return Response.json({ error: "Review not found." }, { status: 404 });

    return Response.json({
      review: {
        id: data.id,
        rating: data.rating,
        title: data.title,
        comment: data.comment,
        reviewerName: data.reviewer_name,
        createdAt: data.created_at,
        isOwn: true,
      },
    });
  } catch (error) {
    console.error("Unable to verify review ownership.", error);
    return Response.json({ error: "Unable to save your review." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const { supabase, user, failed } = await getAuthenticatedUser();
  if (failed) {
    return Response.json({ error: "Unable to verify your sign-in." }, { status: 500 });
  }
  if (!user) {
    return Response.json({ error: "Please sign in to delete your review." }, { status: 401 });
  }

  const { reviewId } = await params;
  if (!isUuid(reviewId)) {
    return Response.json({ error: "Review not found." }, { status: 404 });
  }
  try {
    if (!(await getReviewOwner(supabase, reviewId, user.id))) {
      return Response.json({ error: "Review not found." }, { status: 404 });
    }
    const { error } = await supabase
      .from("reviews")
      .delete()
      .eq("id", reviewId)
      .eq("user_id", user.id);
    if (error) {
      console.error("Unable to delete product review.", error);
      return Response.json({ error: "Unable to delete your review." }, { status: 500 });
    }
    return Response.json({ deleted: true });
  } catch (error) {
    console.error("Unable to verify review ownership.", error);
    return Response.json({ error: "Unable to delete your review." }, { status: 500 });
  }
}
