"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Heart, Minus, Plus } from "lucide-react";
import EditorialImage from "@/components/EditorialImage";
import CustomerReviews from "@/components/CustomerReviews";
import { useCart } from "@/components/CartContext";
import { useWishlist } from "@/components/WishlistContext";
import { Product } from "@/data/types";
import { resolveColorHex } from "@/data/colorHex";
import type { ProductReviewsData } from "@/lib/reviews";

interface ProductDetailViewProps {
  product: Product;
  reviews: ProductReviewsData;
}

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

// Interactive product detail layout with color-aware gallery, selectors, cart feedback, and accordions.
export default function ProductDetailView({
  product,
  reviews,
}: ProductDetailViewProps) {
  const router = useRouter();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [selectedColor, setSelectedColor] = useState<string>(
    product.colors[0] ?? ""
  );
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [cartFeedback, setCartFeedback] = useState<{
    type: "error" | "success";
  } | null>(null);
  const wishlisted = isInWishlist(product.id);
  const [openAccordion, setOpenAccordion] = useState<string | null>(
    "Product details"
  );

  // Use the selected color's resolved gallery if available; otherwise show only the single main image.
  const colorGallery = product.colorImages?.[selectedColor] ?? [];
  const hasColorGallery = colorGallery.length > 0;
  const hasMultipleColorImages = colorGallery.length > 1;
  const mainImage = hasColorGallery
    ? colorGallery[selectedImageIndex] ?? colorGallery[0]
    : product.image;

  const accordions = [
    {
      title: "Product details",
      body: `${product.description} Available in sizes ${product.sizes.join(
        ", "
      )} and finished in ${product.colors.join(" or ")}.`,
    },
    {
      title: "Fabric and care",
      body: "Crafted from natural breathable weaves. Hand wash separately in cold water with mild detergent or dry clean. Dry in shade and press with a warm steam iron.",
    },
  ];

  function handleColorSelect(color: string) {
    setSelectedColor(color);
    setSelectedImageIndex(0);
  }

  function handleAddToCart() {
    if (!selectedSize) {
      setCartFeedback({ type: "error" });
      return;
    }

    addToCart({
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: mainImage,
      size: selectedSize,
      color: selectedColor,
      colorHex: resolveColorHex(
        selectedColor,
        product.colorHex?.[selectedColor]
      ),
      quantity,
    });
    setCartFeedback({ type: "success" });
  }

  function handleBuyNow() {
    if (!selectedSize) {
      setCartFeedback({ type: "error" });
      return;
    }

    addToCart({
      id: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: mainImage,
      size: selectedSize,
      color: selectedColor,
      colorHex: resolveColorHex(
        selectedColor,
        product.colorHex?.[selectedColor]
      ),
      quantity,
    });
    const params = new URLSearchParams({
      buyNow: product.slug,
      size: selectedSize,
      color: selectedColor,
    });
    router.push(`/checkout?${params.toString()}`);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-10 lg:pb-24 lg:pt-12">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#6E6860]"
      >
        <Link href="/" className="transition-colors hover:text-[#6B1E2E]">
          Home
        </Link>
        <ChevronRight
          className="h-3.5 w-3.5 shrink-0"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <Link href="/shop" className="transition-colors hover:text-[#6B1E2E]">
          Shop
        </Link>
        <ChevronRight
          className="h-3.5 w-3.5 shrink-0"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <Link
          href={`/shop?category=${encodeURIComponent(product.category)}`}
          className="transition-colors hover:text-[#6B1E2E]"
        >
          {product.category}
        </Link>
      </nav>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left column: Fixed 3:4 main image and color-driven thumbnail row */}
        <div className="lg:col-span-6">
          <div className="aspect-[3/4] w-full overflow-hidden rounded-[2px] bg-[#E5E4E0]">
            <EditorialImage
              src={mainImage}
              alt={product.name}
              label={product.category}
              sizes="(max-width: 1024px) 100vw, 48vw"
              priority
            />
          </div>

          {hasMultipleColorImages && (
            <div className="product-thumbnail-strip mt-4 flex w-full flex-nowrap gap-2 overflow-x-auto overflow-y-hidden">
              {colorGallery.map((imageSrc, index) => {
                const isSelected = selectedImageIndex === index;
                return (
                  <button
                    key={`${selectedColor}-${imageSrc}-${index}`}
                    type="button"
                    onClick={() => setSelectedImageIndex(index)}
                    onMouseEnter={() => setSelectedImageIndex(index)}
                    aria-label={`View ${selectedColor} image ${index + 1} of ${product.name}`}
                    className={`aspect-[3/4] w-16 shrink-0 overflow-hidden rounded-[2px] bg-[#E5E4E0] transition-colors sm:w-[72px] ${
                      isSelected
                        ? "border-2 border-[#6B1E2E]"
                        : "border border-[#B08D57]/40 hover:border-[#6B1E2E]"
                    }`}
                  >
                    <EditorialImage
                      src={imageSrc}
                      alt={`${product.name} ${selectedColor} thumbnail ${index + 1}`}
                      label={product.category}
                      sizes="(max-width: 640px) 64px, 72px"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right column: Product info, selectors, actions, accordions */}
        <div className="lg:col-span-6">
          <h1 className="mt-5 font-serif text-3xl font-normal tracking-tight text-[#222222] sm:text-4xl">
            {product.name}
          </h1>

          <p className="mt-3 text-lg font-medium text-[#222222]">
            {priceFormatter.format(product.price)}
          </p>

          <p className="mt-5 text-sm leading-relaxed text-[#5C5752] sm:text-base">
            {product.description}
          </p>

          {/* Size selector */}
          <div className="mt-8 border-t border-[#B08D57]/45 pt-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-[#222222]">
                Size
              </span>
              {selectedSize && (
                <span className="text-xs text-[#5C5752]">{selectedSize}</span>
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-2.5">
              {product.sizes.map((size) => {
                const isSelected = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => {
                      setSelectedSize(size);
                      if (cartFeedback?.type === "error") {
                        setCartFeedback(null);
                      }
                    }}
                    className={`min-h-11 min-w-[3rem] rounded-[2px] border px-3.5 py-2 text-xs uppercase tracking-[0.12em] transition-colors lg:min-h-0 ${
                      isSelected
                        ? "border-[#6B1E2E] bg-[#6B1E2E] text-[#FAF7F2]"
                        : "border-[#D6CFC3] bg-transparent text-[#222222] hover:border-[#6B1E2E] hover:text-[#6B1E2E]"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color dots */}
          <div className="mt-6">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-[#222222]">
                Color
              </span>
              <span className="text-xs text-[#5C5752]">{selectedColor}</span>
            </div>

            <div className="mt-3 flex items-center gap-3">
              {product.colors.map((color) => {
                const isSelected = selectedColor === color;
                const hasColorImage =
                  (product.colorImages?.[color]?.length ?? 0) > 0;
                const swatchHex = resolveColorHex(
                  color,
                  product.colorHex?.[color]
                );
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => handleColorSelect(color)}
                    disabled={!hasColorImage}
                    aria-label={`Select color ${color}${
                      hasColorImage ? "" : " (image unavailable)"
                    }`}
                    title={`${color}${hasColorImage ? "" : " (image unavailable)"}`}
                    className={`flex h-11 w-11 items-center justify-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-40 lg:h-7 lg:w-7 ${
                      isSelected
                        ? "border-[#6B1E2E] ring-1 ring-[#6B1E2E]"
                        : "border-[#C9C1B4] enabled:hover:border-[#6B1E2E]"
                    }`}
                  >
                    <span
                      className="h-5 w-5 rounded-full border border-[#222222]/15"
                      style={{ backgroundColor: swatchHex }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity + Add to cart + Wishlist */}
          <div className="mt-8 flex flex-wrap items-stretch gap-3">
            <div
              className="flex items-center rounded-[2px] border border-[#D6CFC3]"
              aria-label="Quantity"
            >
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="min-h-11 min-w-11 px-3 py-3 text-[#222222] transition-colors hover:text-[#6B1E2E] lg:min-h-0 lg:min-w-0"
              >
                <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
              <span className="min-w-[2.25rem] text-center text-sm text-[#222222]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="min-h-11 min-w-11 px-3 py-3 text-[#222222] transition-colors hover:text-[#6B1E2E] lg:min-h-0 lg:min-w-0"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              className="min-h-11 flex-1 rounded-[2px] bg-[#6B1E2E] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F2] transition-colors hover:bg-[#541623]"
            >
              Add to cart
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              className="min-h-11 flex-1 rounded-[2px] border border-[#6B1E2E] px-5 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#6B1E2E] transition-colors hover:bg-[#6B1E2E]/5"
            >
              Buy now
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={
                wishlisted ? "Remove from wishlist" : "Add to wishlist"
              }
              aria-pressed={wishlisted}
              className={`flex items-center justify-center rounded-[2px] border px-4 transition-colors ${
                wishlisted
                  ? "border-[#6B1E2E] text-[#6B1E2E]"
                  : "border-[#D6CFC3] text-[#222222] hover:border-[#6B1E2E] hover:text-[#6B1E2E]"
              }`}
            >
              <Heart
                className="h-4 w-4"
                strokeWidth={1.5}
                fill={wishlisted ? "#6B1E2E" : "none"}
              />
            </button>
          </div>

          {cartFeedback && (
            <div
              role="status"
              className={`mt-3 text-xs tracking-wide ${
                cartFeedback.type === "error"
                  ? "text-[#6B1E2E]"
                  : "text-[#222222]"
              }`}
            >
              {cartFeedback.type === "error" ? (
                "Please select a size"
              ) : (
                <>
                  Added to cart{" "}
                  <Link
                    href="/cart"
                    className="ml-2 border-b border-[#6B1E2E] text-[#6B1E2E] hover:text-[#541623]"
                  >
                    View cart
                  </Link>
                </>
              )}
            </div>
          )}

          {/* Accordions */}
          <div className="mt-10 border-t border-[#B08D57]/45">
            {accordions.map((item) => {
              const isOpen = openAccordion === item.title;
              return (
                <div
                  key={item.title}
                  className="border-b border-[#B08D57]/45"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenAccordion(isOpen ? null : item.title)
                    }
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between py-4 text-left text-xs font-medium uppercase tracking-[0.16em] text-[#222222] transition-colors hover:text-[#6B1E2E]"
                  >
                    <span>{item.title}</span>
                    {isOpen ? (
                      <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                    ) : (
                      <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                    )}
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm leading-relaxed text-[#5C5752]">
                      {item.body}
                    </p>
                  )}
                </div>
              );
            })}
            <div
              id="customer-reviews"
              className="border-b border-[#B08D57]/45"
            >
              <button
                type="button"
                onClick={() =>
                  setOpenAccordion(
                    openAccordion === "Customer Reviews"
                      ? null
                      : "Customer Reviews"
                  )
                }
                aria-expanded={openAccordion === "Customer Reviews"}
                className="flex w-full flex-wrap items-center justify-between gap-2 py-4 text-left text-xs font-medium uppercase tracking-[0.16em] text-[#222222] transition-colors hover:text-[#6B1E2E]"
              >
                <span>
                  Customer Reviews ({reviews.reviews.length})
                  <span className="ml-2 inline-flex items-center gap-1 normal-case tracking-normal">
                    <span className="inline-flex gap-0.5" aria-hidden="true">
                      {Array.from({ length: 5 }, (_, index) => (
                        <span
                          key={index}
                          className={
                            index < Math.round(reviews.averageRating)
                              ? "text-[#B08D57]"
                              : "text-[#D6CFC3]"
                          }
                        >
                          ★
                        </span>
                      ))}
                    </span>
                    <span className="text-[#5C5752]">
                      {reviews.averageRating.toFixed(1)}
                    </span>
                  </span>
                </span>
                {openAccordion === "Customer Reviews" ? (
                  <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                ) : (
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                )}
              </button>
              {openAccordion === "Customer Reviews" && product.databaseId && (
                <CustomerReviews
                  productId={product.databaseId}
                  productSlug={product.slug}
                  reviews={reviews.reviews}
                  currentUserId={reviews.currentUserId}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
