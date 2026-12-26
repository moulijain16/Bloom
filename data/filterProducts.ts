import { Product } from "@/data/types";

export type PriceRangeKey =
  | "under-1000"
  | "1000-2000"
  | "2000-3500"
  | "above-3500";

export type SortOption = "newest" | "price-asc" | "price-desc" | "name-asc";

export interface ShopFilters {
  categories: string[];
  priceRanges: PriceRangeKey[];
  sizes: string[];
  colors: string[];
  search: string;
  sort: SortOption;
}

export const CATEGORY_OPTIONS = ["Kurtis", "Dresses", "Tops", "Sarees"] as const;

export const PRICE_RANGE_OPTIONS: { key: PriceRangeKey; label: string }[] = [
  { key: "under-1000", label: "Under 1000" },
  { key: "1000-2000", label: "1000 to 2000" },
  { key: "2000-3500", label: "2000 to 3500" },
  { key: "above-3500", label: "Above 3500" },
];

export const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL"] as const;

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price low to high" },
  { value: "price-desc", label: "Price high to low" },
  { value: "name-asc", label: "Name A to Z" },
];

function matchesPriceRange(price: number, range: PriceRangeKey): boolean {
  switch (range) {
    case "under-1000":
      return price < 1000;
    case "1000-2000":
      return price >= 1000 && price <= 2000;
    case "2000-3500":
      return price > 2000 && price <= 3500;
    case "above-3500":
      return price > 3500;
  }
}

/**
 * Filters products by search text, categories, price ranges, sizes, and colors,
 * then returns a new array ordered according to the selected sort option.
 */
export function filterAndSortProducts(
  products: Product[],
  filters: ShopFilters
): Product[] {
  const normalizedSearch = filters.search.trim().toLowerCase();

  // 1. Apply all active filter criteria (each active group narrows the result set).
  const filtered = products.filter((product) => {
    // Match search query against product name, category, or description.
    if (normalizedSearch) {
      const searchableText =
        `${product.name} ${product.category} ${product.description}`.toLowerCase();
      if (!searchableText.includes(normalizedSearch)) {
        return false;
      }
    }

    // Match selected categories.
    if (
      filters.categories.length > 0 &&
      !filters.categories.includes(product.category)
    ) {
      return false;
    }

    // Match at least one selected price bucket.
    if (
      filters.priceRanges.length > 0 &&
      !filters.priceRanges.some((range) =>
        matchesPriceRange(product.price, range)
      )
    ) {
      return false;
    }

    // Match at least one selected size.
    if (
      filters.sizes.length > 0 &&
      !filters.sizes.some((size) => product.sizes.includes(size))
    ) {
      return false;
    }

    // Match at least one selected color.
    if (
      filters.colors.length > 0 &&
      !filters.colors.some((color) => product.colors.includes(color))
    ) {
      return false;
    }

    return true;
  });

  // 2. Sort the filtered copy without mutating the source array.
  const sorted = [...filtered];
  switch (filters.sort) {
    case "price-asc":
      sorted.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      sorted.sort((a, b) => b.price - a.price);
      break;
    case "name-asc":
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "newest":
    default:
      break;
  }

  return sorted;
}

function parseListParam(params: URLSearchParams, key: string): string[] {
  return params
    .getAll(key)
    .flatMap((value) => value.split(","))
    .map((item) => item.trim())
    .filter(Boolean);
}

// Reads filter and sort state from URLSearchParams so shared links and back navigation work.
export function parseShopFilters(params: URLSearchParams): ShopFilters {
  const validPriceKeys = new Set<string>(
    PRICE_RANGE_OPTIONS.map((option) => option.key)
  );
  const validSortValues = new Set<string>(
    SORT_OPTIONS.map((option) => option.value)
  );

  const rawSort = params.get("sort") ?? "newest";

  return {
    categories: parseListParam(params, "category"),
    priceRanges: parseListParam(params, "price").filter((item): item is PriceRangeKey =>
      validPriceKeys.has(item)
    ),
    sizes: parseListParam(params, "size"),
    colors: parseListParam(params, "color"),
    search: params.get("search") ?? "",
    sort: validSortValues.has(rawSort) ? (rawSort as SortOption) : "newest",
  };
}

// Serializes ShopFilters back into a clean URL query string.
export function buildShopQueryString(filters: ShopFilters): string {
  const params = new URLSearchParams();

  if (filters.categories.length > 0) {
    params.set("category", filters.categories.join(","));
  }
  if (filters.priceRanges.length > 0) {
    params.set("price", filters.priceRanges.join(","));
  }
  if (filters.sizes.length > 0) {
    params.set("size", filters.sizes.join(","));
  }
  if (filters.colors.length > 0) {
    params.set("color", filters.colors.join(","));
  }
  if (filters.search.trim()) {
    params.set("search", filters.search.trim());
  }
  if (filters.sort !== "newest") {
    params.set("sort", filters.sort);
  }

  return params.toString();
}
