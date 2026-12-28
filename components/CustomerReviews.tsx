"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import type { ProductReviewView } from "@/lib/reviews";

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

const inputClass =
  "mt-2 min-h-11 w-full rounded-[2px] border border-[#D6CFC3] bg-[#FAF7F2] px-3.5 py-3 text-sm text-[#222222] outline-none focus:border-[#6B1E2E]";

function RatingStars({
  rating,
  label,
}: {
  rating: number;
  label: string;
}) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={label}>
      {Array.from({ length: 5 }, (_, index) => (
        <span
          key={index}
          aria-hidden="true"
          className={index < Math.round(rating) ? "text-[#B08D57]" : "text-[#D6CFC3]"}
        >
          ★
        </span>
      ))}
    </span>
  );
}

interface ReviewInput {
  rating: number;
  title: string;
  comment: string;
}

async function readApiResponse(response: Response) {
  const body: unknown = await response.json();
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new Error("The server returned an invalid response.");
  }
  return body as {
    error?: unknown;
    review?: ProductReviewView;
    deleted?: boolean;
  };
}

export default function CustomerReviews({
  productId,
  productSlug,
  reviews: initialReviews,
  currentUserId,
}: {
  productId: string;
  productSlug: string;
  reviews: ProductReviewView[];
  currentUserId: string | null;
}) {
  const [reviews, setReviews] = useState(initialReviews);
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [ratingError, setRatingError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((total, review) => total + review.rating, 0) /
        reviews.length
      : 0;
  const ratingCounts = [5, 4, 3, 2, 1].map((value) => ({
    rating: value,
    count: reviews.filter((review) => review.rating === value).length,
  }));
  const ownReview = reviews.find((review) => review.isOwn);
  const loginPath = `/login?next=${encodeURIComponent(
    `/product/${productSlug}#customer-reviews`
  )}`;

  function openEditForm() {
    if (!ownReview) return;
    setRating(ownReview.rating);
    setTitle(ownReview.title ?? "");
    setComment(ownReview.comment ?? "");
    setRatingError(false);
    setErrorMessage("");
    setSuccessMessage("");
    setIsEditing(true);
    setShowForm(true);
  }

  function openNewForm() {
    setRating(0);
    setTitle("");
    setComment("");
    setRatingError(false);
    setErrorMessage("");
    setSuccessMessage("");
    setIsEditing(false);
    setShowForm(true);
  }

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    if (!rating) {
      setRatingError(true);
      return;
    }

    setRatingError(false);
    setIsSaving(true);
    const input: ReviewInput = { rating, title, comment };
    try {
      const response = await fetch(
        isEditing && ownReview
          ? `/api/reviews/${encodeURIComponent(ownReview.id)}`
          : `/api/products/${encodeURIComponent(productId)}/reviews`,
        {
          method: isEditing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        }
      );
      const result = await readApiResponse(response);
      if (!response.ok || !result.review) {
        throw new Error(
          typeof result.error === "string"
            ? result.error
            : "Unable to save your review."
        );
      }

      setReviews((current) => {
        const next = isEditing
          ? current.map((review) =>
              review.id === result.review?.id
                ? {
                    ...review,
                    ...result.review,
                    verifiedPurchase: review.verifiedPurchase,
                  }
                : review
            )
          : [result.review!, ...current];
        return next.sort(
          (left, right) =>
            new Date(right.createdAt).getTime() -
            new Date(left.createdAt).getTime()
        );
      });
      setSuccessMessage(
        isEditing ? "Your review has been updated. Thank you!" : "Thank you for your review!"
      );
      setShowForm(false);
      setIsEditing(false);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to save your review."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteReview() {
    if (!ownReview || !window.confirm("Delete your review? This cannot be undone.")) {
      return;
    }
    setErrorMessage("");
    setSuccessMessage("");
    setIsSaving(true);
    try {
      const response = await fetch(
        `/api/reviews/${encodeURIComponent(ownReview.id)}`,
        { method: "DELETE" }
      );
      const result = await readApiResponse(response);
      if (!response.ok || !result.deleted) {
        throw new Error(
          typeof result.error === "string"
            ? result.error
            : "Unable to delete your review."
        );
      }
      setReviews((current) => current.filter((review) => review.id !== ownReview.id));
      setSuccessMessage("Your review has been deleted.");
      setShowForm(false);
      setIsEditing(false);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to delete your review."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="pb-5">
      <section className="grid gap-6 border-b border-[#B08D57]/35 pb-6 sm:grid-cols-[minmax(10rem,0.8fr)_minmax(0,1.2fr)]">
        <div>
          <p className="font-serif text-4xl text-[#222222]">
            {averageRating.toFixed(1)}
            <span className="ml-1 text-lg text-[#5C5752]">out of 5</span>
          </p>
          <RatingStars
            rating={averageRating}
            label={`${averageRating.toFixed(1)} out of 5 stars`}
          />
          <p className="mt-1 text-sm text-[#5C5752]">
            {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
          </p>
        </div>
        <div className="space-y-2">
          {ratingCounts.map(({ rating: value, count }) => (
            <div key={value} className="flex items-center gap-3 text-xs text-[#5C5752]">
              <span className="w-8 shrink-0">{value} star</span>
              <div
                className="h-2 flex-1 overflow-hidden rounded-full bg-[#D6CFC3]"
                role="progressbar"
                aria-label={`${value} star reviews`}
                aria-valuemin={0}
                aria-valuemax={reviews.length}
                aria-valuenow={count}
              >
                <div
                  className="h-full rounded-full bg-[#B08D57]"
                  style={{
                    width: `${reviews.length ? (count / reviews.length) * 100 : 0}%`,
                  }}
                />
              </div>
              <span className="w-5 text-right">{count}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3 py-5">
        {!ownReview ? (
          currentUserId ? (
            <button
              type="button"
              onClick={openNewForm}
              className="inline-flex min-h-11 items-center border border-[#6B1E2E] px-5 text-xs font-medium uppercase tracking-[0.14em] text-[#6B1E2E] hover:bg-[#6B1E2E]/5"
            >
              Write a Review
            </button>
          ) : (
            <Link
              href={loginPath}
              className="inline-flex min-h-11 items-center border border-[#6B1E2E] px-5 text-xs font-medium uppercase tracking-[0.14em] text-[#6B1E2E] hover:bg-[#6B1E2E]/5"
            >
              Write a Review
            </Link>
          )
        ) : (
          <>
            <button
              type="button"
              onClick={openEditForm}
              disabled={isSaving}
              className="inline-flex min-h-11 items-center border border-[#6B1E2E] px-5 text-xs font-medium uppercase tracking-[0.14em] text-[#6B1E2E] disabled:opacity-50"
            >
              Edit your review
            </button>
            <button
              type="button"
              onClick={deleteReview}
              disabled={isSaving}
              className="inline-flex min-h-11 items-center px-3 text-xs font-medium uppercase tracking-[0.14em] text-[#6B1E2E] underline underline-offset-4 disabled:opacity-50"
            >
              Delete your review
            </button>
          </>
        )}
      </div>

      {showForm && (
        <form
          onSubmit={submitReview}
          className="mb-6 space-y-4 border border-[#B08D57]/40 bg-[#F1EADF] p-4 sm:p-5"
        >
          <h3 className="font-serif text-xl text-[#222222]">
            {isEditing ? "Edit your review" : "Write a Review"}
          </h3>
          <fieldset>
            <legend className="text-xs font-medium uppercase tracking-[0.12em] text-[#5C5752]">
              Your rating
            </legend>
            <div className="mt-2 flex gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => {
                    setRating(value);
                    setRatingError(false);
                  }}
                  aria-label={`${value} star${value === 1 ? "" : "s"}`}
                  aria-pressed={rating === value}
                  className={`min-h-11 min-w-11 text-2xl ${
                    value <= rating ? "text-[#B08D57]" : "text-[#D6CFC3]"
                  }`}
                >
                  ★
                </button>
              ))}
            </div>
            {ratingError && (
              <p role="alert" className="mt-1 text-sm text-red-700">
                Please choose a rating.
              </p>
            )}
          </fieldset>
          <label className="block">
            <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#5C5752]">
              Title (optional)
            </span>
            <input
              value={title}
              maxLength={100}
              onChange={(event) => setTitle(event.target.value)}
              className={inputClass}
            />
            <span className="mt-1 block text-right text-xs text-[#6E6860]">
              {title.length}/100
            </span>
          </label>
          <label className="block">
            <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#5C5752]">
              Comment (optional)
            </span>
            <textarea
              rows={4}
              value={comment}
              maxLength={1000}
              onChange={(event) => setComment(event.target.value)}
              className={`${inputClass} resize-y`}
            />
            <span className="mt-1 block text-right text-xs text-[#6E6860]">
              {comment.length}/1000
            </span>
          </label>
          {errorMessage && (
            <p role="alert" className="text-sm text-red-700">
              {errorMessage}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="min-h-11 bg-[#6B1E2E] px-5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF7F2] disabled:opacity-60"
            >
              {isSaving ? "Saving..." : isEditing ? "Save review" : "Submit review"}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              disabled={isSaving}
              className="min-h-11 border border-[#6B1E2E] px-5 text-xs uppercase tracking-[0.14em] text-[#6B1E2E] disabled:opacity-60"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {successMessage && (
        <p role="status" className="mb-5 text-sm text-green-800">
          {successMessage}
        </p>
      )}
      {errorMessage && !showForm && (
        <p role="alert" className="mb-5 text-sm text-red-700">
          {errorMessage}
        </p>
      )}

      {reviews.length === 0 ? (
        <p className="border-t border-[#B08D57]/35 py-5 text-sm text-[#5C5752]">
          No reviews yet. Be the first to review.
        </p>
      ) : (
        <div className="divide-y divide-[#B08D57]/35 border-t border-[#B08D57]/35">
          {reviews.map((review) => (
            <article key={review.id} className="py-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <RatingStars
                  rating={review.rating}
                  label={`${review.rating} out of 5 stars`}
                />
                {review.verifiedPurchase && (
                  <span className="text-xs text-green-800">
                    Verified purchase
                  </span>
                )}
              </div>
              {review.title && (
                <h3 className="mt-2 text-sm font-medium text-[#222222]">
                  {review.title}
                </h3>
              )}
              {review.comment && (
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#5C5752]">
                  {review.comment}
                </p>
              )}
              <p className="mt-3 text-xs text-[#6E6860]">
                {review.reviewerName} ·{" "}
                {dateFormatter.format(new Date(review.createdAt))}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
