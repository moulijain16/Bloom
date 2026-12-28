"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronRight, SlidersHorizontal, X } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { Product } from "@/data/types";
import { DEFAULT_COLOR_HEX, resolveColorHex } from "@/data/colorHex";
import {
  buildShopQueryString,
  CATEGORY_OPTIONS,
  filterAndSortProducts,
  parseShopFilters,
  PRICE_RANGE_OPTIONS,
  PriceRangeKey,
  ShopFilters,
  SIZE_OPTIONS,
  SORT_OPTIONS,
  SortOption,
} from "@/data/filterProducts";

interface ShopCatalogProps {
  products: Product[];
}

// Shop catalog with URL-backed filters, mobile slide-in drawer, sorting, and responsive product grid.
export default function ShopCatalog({ products }: ShopCatalogProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filters = useMemo(
    () => parseShopFilters(new URLSearchParams(searchParams.toString())),
    [searchParams]
  );

  const allColors = useMemo(
    () => Array.from(new Set(products.flatMap((product) => product.colors))).sort(),
    [products]
  );
  const colorHexByName = useMemo(() => {
    const result = new Map<string, string>();
    for (const product of products) {
      for (const color of product.colors) {
        const hex = resolveColorHex(color, product.colorHex?.[color]);
        if (!result.has(color) || result.get(color) === DEFAULT_COLOR_HEX) {
          result.set(color, hex);
        }
      }
    }
    return result;
  }, [products]);

  const filteredProducts = useMemo(
    () => filterAndSortProducts(products, filters),
    [products, filters]
  );

  const activeFilterCount =
    filters.categories.length +
    filters.priceRanges.length +
    filters.sizes.length +
    filters.colors.length +
    (filters.search.trim() ? 1 : 0);

  function updateFilters(nextFilters: ShopFilters) {
    const query = buildShopQueryString(nextFilters);
    router.push(query ? `/shop?${query}` : "/shop", { scroll: false });
  }

  function toggleValue(list: string[], value: string): string[] {
    return list.includes(value)
      ? list.filter((item) => item !== value)
      : [...list, value];
  }

  function clearAllFilters() {
    updateFilters({
      categories: [],
      priceRanges: [],
      sizes: [],
      colors: [],
      search: "",
      sort: filters.sort,
    });
  }

  function renderFilterGroups() {
    return (
      <div className="space-y-8">
        {/* Category filter */}
        <div>
          <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-[#222222]">
            Category
          </h2>
          <div className="mt-3.5 space-y-2.5">
            {CATEGORY_OPTIONS.map((category) => (
              <label
                key={category}
                className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-[#222222] lg:min-h-0"
              >
                <input
                  type="checkbox"
                  checked={filters.categories.includes(category)}
                  onChange={() =>
                    updateFilters({
                      ...filters,
                      categories: toggleValue(filters.categories, category),
                    })
                  }
                  className="h-4 w-4 rounded-[2px] border-[#C9C1B4] accent-[#6B1E2E]"
                />
                <span>{category}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Price range filter */}
        <div className="border-t border-[#B08D57]/45 pt-6">
          <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-[#222222]">
            Price Range
          </h2>
          <div className="mt-3.5 space-y-2.5">
            {PRICE_RANGE_OPTIONS.map((option) => (
              <label
                key={option.key}
                className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-[#222222] lg:min-h-0"
              >
                <input
                  type="checkbox"
                  checked={filters.priceRanges.includes(option.key)}
                  onChange={() =>
                    updateFilters({
                      ...filters,
                      priceRanges: toggleValue(
                        filters.priceRanges,
                        option.key
                      ) as PriceRangeKey[],
                    })
                  }
                  className="h-4 w-4 rounded-[2px] border-[#C9C1B4] accent-[#6B1E2E]"
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Size filter */}
        <div className="border-t border-[#B08D57]/45 pt-6">
          <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-[#222222]">
            Size
          </h2>
          <div className="mt-3.5 grid grid-cols-2 gap-2.5">
            {SIZE_OPTIONS.map((size) => (
              <label
                key={size}
                className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-[#222222] lg:min-h-0"
              >
                <input
                  type="checkbox"
                  checked={filters.sizes.includes(size)}
                  onChange={() =>
                    updateFilters({
                      ...filters,
                      sizes: toggleValue(filters.sizes, size),
                    })
                  }
                  className="h-4 w-4 rounded-[2px] border-[#C9C1B4] accent-[#6B1E2E]"
                />
                <span>{size}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Color filter */}
        <div className="border-t border-[#B08D57]/45 pt-6">
          <h2 className="text-xs font-medium uppercase tracking-[0.18em] text-[#222222]">
            Color
          </h2>
          <div className="mt-3.5 max-h-56 space-y-2.5 overflow-y-auto pr-1">
            {allColors.map((color) => (
              <label
                key={color}
                className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-[#222222] lg:min-h-0"
              >
                <input
                  type="checkbox"
                  checked={filters.colors.includes(color)}
                  onChange={() =>
                    updateFilters({
                      ...filters,
                      colors: toggleValue(filters.colors, color),
                    })
                  }
                  className="h-4 w-4 rounded-[2px] border-[#C9C1B4] accent-[#6B1E2E]"
                />
                <span
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 rounded-full border border-[#C9C1B4]"
                  style={{
                    backgroundColor:
                      colorHexByName.get(color) ?? DEFAULT_COLOR_HEX,
                  }}
                />
                <span>{color}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Clear all filters */}
        <div className="border-t border-[#B08D57]/45 pt-6">
          <button
            type="button"
            onClick={clearAllFilters}
            className="min-h-11 w-full rounded-[2px] border border-[#222222] px-4 py-2.5 text-xs uppercase tracking-[0.16em] text-[#222222] transition-colors hover:border-[#6B1E2E] hover:text-[#6B1E2E] lg:min-h-0"
          >
            Clear all filters
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-10 lg:pb-24 lg:pt-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#6E6860]"
      >
        <Link href="/" className="transition-colors hover:text-[#6B1E2E]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
        <span className="text-[#222222]">Shop</span>
      </nav>

      {/* Page heading */}
      <div className="mt-5 border-b border-[#B08D57]/45 pb-8">
        <h1 className="font-serif text-4xl font-normal tracking-tight text-[#222222] sm:text-5xl">
          Shop
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#5C5752]">
          Handwoven kurtis, breathable linen dresses, tailored tops, and artisan
          sarees made in small seasonal batches.
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-10 lg:mt-10 lg:flex-row lg:gap-12">
        {/* Desktop filter sidebar */}
        <aside className="hidden w-60 shrink-0 lg:block" aria-label="Filters">
          {renderFilterGroups()}
        </aside>

        {/* Main product area */}
        <div className="min-w-0 flex-1">
          {/* Toolbar above grid */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#B08D57]/45 pb-4">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="inline-flex min-h-11 items-center gap-2 rounded-[2px] border border-[#D6CFC3] px-3.5 py-2 text-xs uppercase tracking-[0.15em] text-[#222222] transition-colors hover:border-[#6B1E2E] hover:text-[#6B1E2E] lg:hidden"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.5} />
                Filters
                {activeFilterCount > 0 && (
                  <span className="text-[#6B1E2E]">({activeFilterCount})</span>
                )}
              </button>

              <p className="text-xs uppercase tracking-[0.15em] text-[#5C5752]">
                Showing {filteredProducts.length}{" "}
                {filteredProducts.length === 1 ? "product" : "products"}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <label
                htmlFor="shop-sort"
                className="text-xs uppercase tracking-[0.15em] text-[#6E6860]"
              >
                Sort
              </label>
              <select
                id="shop-sort"
                value={filters.sort}
                onChange={(e) =>
                  updateFilters({
                    ...filters,
                    sort: e.target.value as SortOption,
                  })
                }
                className="min-h-11 rounded-[2px] border border-[#D6CFC3] bg-[#FAF7F2] px-3 py-2 text-xs text-[#222222] transition-colors focus:border-[#6B1E2E] focus:outline-none lg:min-h-0"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Active search indicator */}
          {filters.search.trim() && (
            <div className="mt-4 flex items-center justify-between border border-[#B08D57]/45 bg-[#F1EADF] px-4 py-2.5 text-xs text-[#222222]">
              <span>
                Search results for{" "}
                <strong className="font-medium">&ldquo;{filters.search.trim()}&rdquo;</strong>
              </span>
              <button
                type="button"
                onClick={() => updateFilters({ ...filters, search: "" })}
                className="inline-flex items-center gap-1 uppercase tracking-[0.14em] text-[#6B1E2E] hover:underline"
              >
                Clear search
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>
          )}

          {/* Product grid or empty state */}
          {filteredProducts.length > 0 ? (
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-7 lg:gap-y-12">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="mt-12 border border-[#E5DFD5] px-6 py-16 text-center">
              <p className="font-serif text-2xl font-normal text-[#222222]">
                No pieces match these filters
              </p>
              <p className="mt-2 text-sm text-[#5C5752]">
                Try removing one or more filters to view the full collection.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-6 inline-flex min-h-11 items-center justify-center rounded-[2px] bg-[#6B1E2E] px-6 py-3 text-xs uppercase tracking-[0.16em] text-[#FAF7F2] transition-colors hover:bg-[#541623] lg:min-h-0"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile slide-in filter drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#222222]/40"
            onClick={() => setMobileFiltersOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col overflow-y-auto border-r border-[#E5DFD5] bg-[#FAF7F2] p-6">
            <div className="mb-6 flex items-center justify-between border-b border-[#B08D57]/45 pb-4">
              <span className="font-serif text-xl text-[#222222]">Filters</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="flex h-11 w-11 items-center justify-center text-[#222222] hover:text-[#6B1E2E]"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>
            {renderFilterGroups()}
          </div>
        </div>
      )}
    </div>
  );
}
