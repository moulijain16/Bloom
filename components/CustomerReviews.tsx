"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  REVIEW_PHOTO_LIMIT,
  REVIEW_PHOTO_MAX_BYTES,
  REVIEW_PHOTO_MIME_TYPES,
} from "@/lib/reviewPhotos";
import type { ProductReviewView } from "@/lib/reviews";

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

const inputClass =
  "mt-2 min-h-11 w-full rounded-md border border-[#6B1E2E]/45 bg-[#F2EADF] px-3.5 py-3 text-sm text-[#6B1E2E] outline-none focus:border-[#6B1E2E]";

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
          className={index < Math.round(rating) ? "text-[#6B1E2E]" : "text-[#F2EADF]"}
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
  photoPaths: string[];
}

interface ReviewPhotoItem {
  key: string;
  path?: string;
  file?: File;
  preview: string;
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
    warning?: string;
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
  const [photoItems, setPhotoItems] = useState<ReviewPhotoItem[]>([]);
  const [largePhoto, setLargePhoto] = useState<string | null>(null);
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

  function currentReviewPhotos(review: ProductReviewView | undefined) {
    if (!review) return [];
    return (review.photoPaths ?? []).map((path, index) => ({
      key: `${path}-${index}`,
      path,
      preview: review.photoUrls[index],
    }));
  }

  function openEditForm() {
    if (!ownReview) return;
    setRating(ownReview.rating);
    setTitle(ownReview.title ?? "");
    setComment(ownReview.comment ?? "");
    setRatingError(false);
    setErrorMessage("");
    setSuccessMessage("");
    setPhotoItems(currentReviewPhotos(ownReview));
    setIsEditing(true);
    setShowForm(true);
  }

  function openNewForm() {
    setRating(0);
    setTitle("");
    setComment("");
    setPhotoItems([]);
    setRatingError(false);
    setErrorMessage("");
    setSuccessMessage("");
    setIsEditing(false);
    setShowForm(true);
  }

  function removePhoto(photo: ReviewPhotoItem) {
    if (photo.file) URL.revokeObjectURL(photo.preview);
    setPhotoItems((current) =>
      current.filter((item) => item.key !== photo.key)
    );
  }

  function selectPhotos(files: FileList | null) {
    if (!files?.length) return;
    setErrorMessage("");
    const selected = Array.from(files);
    const validFiles: File[] = [];
    const allowedTypes = new Set<string>(REVIEW_PHOTO_MIME_TYPES);
    for (const file of selected) {
      if (!allowedTypes.has(file.type)) {
        setErrorMessage("Choose JPG, PNG or WebP photos.");
        continue;
      }
      if (file.size > REVIEW_PHOTO_MAX_BYTES) {
        setErrorMessage("Each photo must be 2 MB or smaller.");
        continue;
      }
      validFiles.push(file);
    }

    const available = REVIEW_PHOTO_LIMIT - photoItems.length;
    if (validFiles.length > available) {
      setErrorMessage("You can add up to 3 photos to a review.");
    }
    const added = validFiles.slice(0, Math.max(available, 0)).map((file) => ({
      key: `${file.name}-${crypto.randomUUID()}`,
      file,
      preview: URL.createObjectURL(file),
    }));
    setPhotoItems((current) => [...current, ...added]);
  }

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    if (!rating) {
      setRatingError(true);
      return;
    }
    if (!currentUserId) {
      setErrorMessage("Please sign in to upload review photos.");
      return;
    }

    setRatingError(false);
    setIsSaving(true);
    const supabase = createClient();
    const uploadedPaths: string[] = [];
    try {
      const photoPaths: string[] = [];
      for (const photo of photoItems) {
        if (photo.path) {
          photoPaths.push(photo.path);
          continue;
        }
        if (!photo.file) continue;

        const extension =
          photo.file.type === "image/jpeg"
            ? "jpg"
            : photo.file.type === "image/png"
              ? "png"
              : "webp";
        const path = `${currentUserId}/${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage
          .from("review-photos")
          .upload(path, photo.file, {
            contentType: photo.file.type,
            upsert: false,
          });
        if (uploadError) throw new Error(`Unable to upload photo: ${uploadError.message}`);
        uploadedPaths.push(path);
        photoPaths.push(path);
      }

      const input: ReviewInput = { rating, title, comment, photoPaths };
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
      if (result.warning) setErrorMessage(result.warning);
      photoItems
        .filter((photo) => photo.file)
        .forEach((photo) => URL.revokeObjectURL(photo.preview));
      setShowForm(false);
      setIsEditing(false);
    } catch (error) {
      if (uploadedPaths.length > 0) {
        const { error: cleanupError } = await supabase.storage
          .from("review-photos")
          .remove(uploadedPaths);
        if (cleanupError) {
          console.error("Unable to clean up uploaded review photos.", cleanupError);
        }
      }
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
      setPhotoItems([]);
      if (result.warning) setErrorMessage(result.warning);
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
    <div className="pb-5 pt-5">
      <h2 className="mb-5 font-serif text-xl text-[#6B1E2E] sm:text-2xl">
        Customer Reviews
      </h2>
      <section className="grid gap-6 border-b border-[#6B1E2E]/35 pb-6 sm:grid-cols-[minmax(10rem,0.8fr)_minmax(0,1.2fr)]">
        <div>
          <p className="font-serif text-4xl text-[#6B1E2E]">
            {averageRating.toFixed(1)}
          </p>
          <RatingStars
            rating={averageRating}
            label={`${averageRating.toFixed(1)} out of 5 stars`}
          />
          <p className="mt-1 text-sm text-[#6B1E2E]">
            {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
          </p>
        </div>
        <div className="space-y-2">
          {ratingCounts.map(({ rating: value, count }) => (
            <div key={value} className="grid grid-cols-[4.5rem_minmax(0,1fr)_1.5rem] items-center gap-3 text-xs text-[#6B1E2E]">
              <span className="w-full whitespace-nowrap">{value} stars</span>
              <div
                className="h-2 w-full overflow-hidden rounded-full bg-[#6B1E2E]/15"
                role="progressbar"
                aria-label={`${value} star reviews`}
                aria-valuemin={0}
                aria-valuemax={reviews.length}
                aria-valuenow={count}
              >
                <div
                  className="h-full rounded-full bg-[#6B1E2E]"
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

      {showForm && (
        <form
          onSubmit={submitReview}
          className="mb-6 space-y-4 border border-[#6B1E2E]/40 bg-[#F2EADF] p-4 sm:p-5"
        >
          <h3 className="font-serif text-xl text-[#6B1E2E]">
            {isEditing ? "Edit your review" : "Write a Review"}
          </h3>
          <fieldset>
            <legend className="text-xs font-medium uppercase tracking-[0.12em] text-[#6B1E2E]">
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
                    value <= rating
  ? "text-[#6B1E2E]"
  : "text-transparent [-webkit-text-stroke:1.5px_#6B1E2E]"
                  }`}
                >
                  ★
                </button>
              ))}
            </div>
            {ratingError && (
              <p role="alert" className="mt-1 text-sm text-maroon">
                Please choose a rating.
              </p>
            )}
          </fieldset>
          <label className="block">
            <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#6B1E2E]">
              Title (optional)
            </span>
            <input
              value={title}
              maxLength={100}
              onChange={(event) => setTitle(event.target.value)}
              className={inputClass}
            />
            <span className="mt-1 block text-right text-xs text-[#6B1E2E]">
              {title.length}/100
            </span>
          </label>
          <label className="block">
            <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#6B1E2E]">
              Comment (optional)
            </span>
            <textarea
              rows={4}
              value={comment}
              maxLength={1000}
              onChange={(event) => setComment(event.target.value)}
              className={`${inputClass} resize-y`}
            />
            <span className="mt-1 block text-right text-xs text-[#6B1E2E]">
              {comment.length}/1000
            </span>
          </label>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#6B1E2E]">
              Photos (optional, up to 3)
            </p>
            <p className="mt-1 text-xs text-[#6B1E2E]">
              JPG, PNG or WebP · 2 MB maximum per photo
            </p>
            {photoItems.length < REVIEW_PHOTO_LIMIT && (
              <label className="mt-2 inline-flex min-h-11 cursor-pointer items-center border border-[#6B1E2E] px-4 text-xs uppercase tracking-[0.12em] text-[#6B1E2E]">
                Add photos
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={isSaving}
                  onChange={(event) => {
                    selectPhotos(event.currentTarget.files);
                    event.currentTarget.value = "";
                  }}
                  className="sr-only"
                />
              </label>
            )}
            {photoItems.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-3">
                {photoItems.map((photo) => (
                  <div key={photo.key} className="relative h-20 w-20 shrink-0">
                    <Image
                      src={photo.preview}
                      alt="Review photo preview"
                      fill
                      sizes="80px"
                      unoptimized
                      className="rounded-md object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(photo)}
                      disabled={isSaving}
                      aria-label="Remove photo"
                      className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#6B1E2E] text-[#F2EADF] disabled:opacity-60"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          {errorMessage && (
            <p role="alert" className="text-sm text-maroon">
              {errorMessage}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="min-h-11 bg-[#6B1E2E] px-5 text-xs font-medium uppercase tracking-[0.14em] text-[#F2EADF] disabled:opacity-60"
            >
              {isSaving ? "Saving..." : isEditing ? "Save review" : "Submit review"}
            </button>
            <button
              type="button"
              onClick={() => {
                photoItems
                  .filter((photo) => photo.file)
                  .forEach((photo) => URL.revokeObjectURL(photo.preview));
                setPhotoItems(
                  isEditing ? currentReviewPhotos(ownReview) : []
                );
                setShowForm(false);
                setErrorMessage("");
              }}
              disabled={isSaving}
              className="min-h-11 border border-[#6B1E2E] px-5 text-xs uppercase tracking-[0.14em] text-[#6B1E2E] disabled:opacity-60"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {successMessage && (
        <p role="status" className="mb-5 text-sm text-maroon">
          {successMessage}
        </p>
      )}
      {errorMessage && !showForm && (
        <p role="alert" className="mb-5 text-sm text-maroon">
          {errorMessage}
        </p>
      )}

      {reviews.length === 0 ? (
        <p className="border-t border-[#6B1E2E]/35 py-5 text-sm text-[#6B1E2E]">
          No reviews yet. Be the first to review.
        </p>
      ) : (
        <div className="divide-y divide-[#6B1E2E]/35 border-t border-[#6B1E2E]/35">
          {reviews.map((review) => (
            <article key={review.id} className="py-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <RatingStars
                  rating={review.rating}
                  label={`${review.rating} out of 5 stars`}
                />
                {review.verifiedPurchase && (
                  <span className="text-xs text-maroon">
                    Verified purchase
                  </span>
                )}
              </div>
              {review.title && (
                <h3 className="mt-2 text-sm font-medium text-[#6B1E2E]">
                  {review.title}
                </h3>
              )}
              {review.comment && (
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#6B1E2E]">
                  {review.comment}
                </p>
              )}
              {review.photoUrls.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {review.photoUrls.map((photoUrl, index) => (
                    <button
                      key={review.photoPaths[index] ?? photoUrl}
                      type="button"
                      onClick={() => setLargePhoto(photoUrl)}
                      aria-label={`View review photo ${index + 1}`}
                      className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md border border-[#6B1E2E]/50 sm:h-20 sm:w-20"
                    >
                      <Image
                        src={photoUrl}
                        alt={`Review photo ${index + 1}`}
                        fill
                        sizes="80px"
                        unoptimized
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
              <p className="mt-3 text-xs text-[#6B1E2E]">
                {review.reviewerName} ·{" "}
                {dateFormatter.format(new Date(review.createdAt))}
              </p>
            </article>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3 pt-5">
        {!ownReview ? (
          currentUserId ? (
            <button
              type="button"
              onClick={openNewForm}
              className="inline-flex min-h-11 items-center rounded-md border border-[#6B1E2E] px-5 text-xs font-medium uppercase tracking-[0.14em] text-[#6B1E2E] transition-colors hover:bg-[#6B1E2E]/5"
            >
              Write a Review
            </button>
          ) : (
            <Link
              href={loginPath}
              className="inline-flex min-h-11 items-center rounded-md border border-[#6B1E2E] px-5 text-xs font-medium uppercase tracking-[0.14em] text-[#6B1E2E] transition-colors hover:bg-[#6B1E2E]/5"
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
              className="inline-flex min-h-11 items-center rounded-md border border-[#6B1E2E] px-5 text-xs font-medium uppercase tracking-[0.14em] text-[#6B1E2E] disabled:opacity-50"
            >
              Edit your review
            </button>
            <button
              type="button"
              onClick={deleteReview}
              disabled={isSaving}
              className="inline-flex min-h-11 items-center rounded-md px-3 text-xs font-medium uppercase tracking-[0.14em] text-[#6B1E2E] underline underline-offset-4 disabled:opacity-50"
            >
              Delete your review
            </button>
          </>
        )}
      </div>
      {largePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Review photo"
          className="fixed inset-0 z-50 flex items-center justify-center bg-maroon/80 p-4"
        >
          <button
            type="button"
            onClick={() => setLargePhoto(null)}
            aria-label="Close photo"
            className="absolute inset-0 cursor-default"
          />
          <button
            type="button"
            onClick={() => setLargePhoto(null)}
            aria-label="Close photo"
            className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-[#F2EADF] text-[#6B1E2E]"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="relative z-[1] h-[80vh] w-full max-w-3xl">
            <Image
              src={largePhoto}
              alt="Enlarged customer review photo"
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              unoptimized
              className="object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
