"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { Product } from "@/data/types";
import EditorialImage from "@/components/EditorialImage";
import { useWishlist } from "@/components/WishlistContext";
import { resolveColorHex } from "@/data/colorHex";

interface ProductCardProps {
  product: Product;
  showColorSwatches?: boolean;
}

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

// Displays a linked product tile that transitions smoothly through front, back, and side/detail views on hover.
export default function ProductCard({
  product,
  showColorSwatches = false,
}: ProductCardProps) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const isSaved = isInWishlist(product.id);

  const views =
    product.hoverImages && product.hoverImages.length > 0
      ? product.hoverImages
      : product.image
        ? [product.image]
        : [];

  const [hovered, setHovered] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!hovered || views.length <= 1) {
      setActiveIndex(0);
      return;
    }

    // Show back (or second) view immediately on hover, then advance to third view if available.
    setActiveIndex(1);

    if (views.length <= 2) {
      return;
    }

    const timer = window.setTimeout(() => {
      setActiveIndex(2);
    }, 900);

    return () => window.clearTimeout(timer);
  }, [hovered, views.length]);

  const hasMultipleViews = views.length > 1;

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className="group"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-md border border-maroon/30 bg-cream transition-colors duration-300 group-hover:border-maroon">
        <Link
          href={`/product/${product.slug}`}
          className="relative block h-full w-full"
          aria-label={`View ${product.name}`}
        >
          {views.length > 0 ? (
            views.map((viewSrc, index) => {
              // Keep base front image solid underneath while upper views crossfade cleanly over it.
              const isBase = index === 0;
              const isActive = activeIndex === index;
              const layerClass = isBase
                ? "z-0 opacity-100"
                : isActive
                  ? "z-20 opacity-100"
                  : "z-10 opacity-0";

              return (
                <div
                  key={`${viewSrc}-${index}`}
                  className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${layerClass}`}
                >
                  <EditorialImage
                    src={viewSrc}
                    alt={product.name}
                    label={product.category}
                    eager
                    className={
                      !hasMultipleViews
                        ? "transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        : ""
                    }
                  />
                </div>
              );
            })
          ) : (
            <EditorialImage
              src={null}
              alt={product.name}
              label={product.category}
            />
          )}
        </Link>
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={
            isSaved
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={isSaved}
          className="absolute right-2 top-2 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-maroon/35 bg-cream text-maroon transition-colors hover:border-maroon lg:h-8 lg:w-8"
        >
          <Heart
            className="h-4 w-4"
            strokeWidth={1.5}
            fill={isSaved ? "#6B1E2E" : "none"}
          />
        </button>
      </div>

      <Link
        href={`/product/${product.slug}`}
        className="mt-3.5 flex items-baseline justify-between gap-3 border-b border-maroon/30 pb-2 transition-colors duration-300 group-hover:border-maroon"
      >
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-[0.16em] text-maroon/80">
            {product.category}
          </p>
          <h3 className="mt-1 truncate font-serif text-[17px] font-normal text-maroon">
            {product.name}
          </h3>
        </div>

        <span className="shrink-0 text-sm font-medium text-maroon">
          {priceFormatter.format(product.price)}
        </span>
      </Link>
      {showColorSwatches && (
        <div className="mt-3 flex flex-wrap gap-2" aria-label="Available colors">
          {product.colors
            .filter((color) => (product.colorImages?.[color]?.length ?? 0) > 0)
            .map((color) => (
            <span
              key={color}
              title={color}
              aria-label={color}
              className="h-4 w-4 rounded-full border border-maroon/35"
              style={{
                backgroundColor: resolveColorHex(
                  color,
                  product.colorHex?.[color]
                ),
              }}
            />
          ))}
        </div>
      )}
    </article>
  );
}
