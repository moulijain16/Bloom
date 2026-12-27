"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { Product } from "@/data/types";
import EditorialImage from "@/components/EditorialImage";
import { useWishlist } from "@/components/WishlistContext";

interface ProductCardProps {
  product: Product;
}

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

// Displays a single linked product tile with an image placeholder, title, price, and subtle hover transition.
export default function ProductCard({ product }: ProductCardProps) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const isSaved = isInWishlist(product.id);

  return (
    <article>
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[2px] bg-[#E5E4E0]">
        <Link
          href={`/product/${product.slug}`}
          className="group block h-full"
          aria-label={`View ${product.name}`}
        >
          <EditorialImage
            src={product.image}
            alt={product.name}
            label={product.category}
            className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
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
          className="absolute right-2 top-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-[#FAF7F2]/90 text-[#6B1E2E] shadow-sm transition-colors hover:bg-[#FAF7F2] lg:h-8 lg:w-8"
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
        className="group mt-3.5 flex items-baseline justify-between gap-3 border-b border-[#B08D57]/35 pb-2 transition-colors duration-300 hover:border-[#6B1E2E]"
      >
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#6E6860]">
            {product.category}
          </p>
          <h3 className="mt-1 truncate font-serif text-[17px] font-normal text-[#222222] transition-colors duration-300 group-hover:text-[#6B1E2E]">
            {product.name}
          </h3>
        </div>

        <span className="shrink-0 text-sm font-medium text-[#222222]">
          {priceFormatter.format(product.price)}
        </span>
      </Link>
    </article>
  );
}
