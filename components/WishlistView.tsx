"use client";

import Link from "next/link";
import { ChevronRight, Heart } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { useWishlist } from "@/components/WishlistContext";
import { Product } from "@/data/types";

export default function WishlistView({ products }: { products: Product[] }) {
  const { productIds, isLoaded } = useWishlist();
  const savedProducts = products.filter((product) =>
    productIds.includes(product.id)
  );

  return (
    <div className="min-w-0">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#6E6860]"
      >
        <Link href="/" className="transition-colors hover:text-[#6B1E2E]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        <span className="text-[#222222]">Wishlist</span>
      </nav>

      <h1 className="mt-5 font-serif text-3xl font-normal tracking-tight text-[#222222] sm:text-4xl">
        Your Wishlist
      </h1>

      {!isLoaded ? (
        <p className="mt-10 text-sm text-[#5C5752]">
          Loading your wishlist...
        </p>
      ) : savedProducts.length === 0 ? (
        <div className="mt-10 border-t border-[#B08D57]/45 py-16 text-center">
          <Heart
            className="mx-auto h-8 w-8 text-[#6B1E2E]"
            strokeWidth={1.25}
            aria-hidden="true"
          />
          <h2 className="mt-5 font-serif text-2xl font-normal text-[#222222]">
            Your wishlist is waiting
          </h2>
          <p className="mt-2 text-sm text-[#5C5752]">
            Save the pieces you love and find them here.
          </p>
          <Link
            href="/shop"
            className="mt-7 inline-flex min-h-11 items-center rounded-[2px] bg-[#6B1E2E] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] transition-colors hover:bg-[#541623] lg:min-h-0"
          >
            Explore the collection
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 border-t border-[#B08D57]/45 pt-8 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-8">
          {savedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              showColorSwatches
            />
          ))}
        </div>
      )}
    </div>
  );
}
