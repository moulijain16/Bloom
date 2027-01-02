import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Json, ProductRecord } from "@/lib/supabase/database.types";
import { LEGACY_PRODUCT_IDS } from "@/data/legacyProductIds";
import { Product, ProductCategory } from "@/data/types";
import { resolveImage, resolveSiblingProductViews } from "@/data/resolveImage";

const PRODUCT_CATEGORIES = new Set<ProductCategory>([
  "Kurtis",
  "Dresses",
  "Tops",
  "Sarees",
]);

function isStringArray(value: Json): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function readStringMap(value: Json, field: string): Record<string, string> {
  if (value === null) return {};
  if (typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`Product ${field} must be a JSON object.`);
  }

  const result: Record<string, string> = {};
  for (const [key, item] of Object.entries(value)) {
    if (typeof item !== "string") {
      throw new Error(`Product ${field} contains an invalid value.`);
    }
    result[key] = item;
  }
  return result;
}

function readImageMap(value: Json): Record<string, string[]> {
  if (value === null) return {};
  if (typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Product color_images must be a JSON object.");
  }

  const result: Record<string, string[]> = {};
  for (const [color, images] of Object.entries(value)) {
    if (images === undefined || images === null || !isStringArray(images)) {
      throw new Error(`Product images for ${color} must be an array of strings.`);
    }

    const resolved = images
      .map((image) => resolveImage(image))
      .filter((image): image is string => image !== null);
    if (resolved.length > 0) result[color] = resolved;
  }
  return result;
}

function assertCategory(category: string): asserts category is ProductCategory {
  if (!PRODUCT_CATEGORIES.has(category as ProductCategory)) {
    throw new Error(`Unknown product category: ${category}`);
  }
}

export function mapProductRecord(row: ProductRecord): Product {
  assertCategory(row.category);
  if (!isStringArray(row.colors)) {
    throw new Error(`Product ${row.slug} colors must be an array of strings.`);
  }

  const colorHex = readStringMap(row.color_hex, "color_hex");
  const colorImages = readImageMap(row.color_images);
  const image = row.image ? resolveImage(row.image) : null;
  const primaryColor = row.colors[0];
  if (image && primaryColor) {
    const primaryGallery = colorImages[primaryColor] ?? [];
    colorImages[primaryColor] = primaryGallery.includes(image)
      ? primaryGallery
      : [image, ...primaryGallery];
  }

  // Enrich each color gallery with any matching front/back/side/detail files on disk.
  for (const [color, gallery] of Object.entries(colorImages)) {
    colorImages[color] = resolveSiblingProductViews(gallery[0] ?? null, gallery);
  }

  const primaryGallery = primaryColor ? colorImages[primaryColor] : undefined;
  const hoverImages = resolveSiblingProductViews(image, primaryGallery);

  return {
    id: row.id,
    databaseId: row.id,
    slug: row.slug,
    name: row.name,
    price: row.price,
    category: row.category,
    description: row.description,
    sizes: row.sizes,
    colors: row.colors,
    colorHex,
    image: hoverImages[0] ?? image,
    hoverImages,
    colorImages,
    stock: row.stock,
    isNew: row.is_new,
  };
}

export function mapStorefrontProductRecord(row: ProductRecord): Product {
  const product = mapProductRecord(row);
  return {
    ...product,
    id: LEGACY_PRODUCT_IDS[row.slug] ?? row.id,
  };
}

export function getCanonicalProductSlugFromLegacyId(
  legacyId: string
): string | null {
  return (
    Object.entries(LEGACY_PRODUCT_IDS).find(([, id]) => id === legacyId)?.[0] ??
    null
  );
}

export async function getStorefrontProducts(): Promise<Product[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false })
    .order("id", { ascending: true });

  if (error) {
    throw new Error(`Unable to load products: ${error.message}`);
  }

  return data.map(mapStorefrontProductRecord);
}

export async function getStorefrontProductBySlug(
  slug: string
): Promise<Product | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error(`Unable to load product: ${error.message}`);
  }

  return data ? mapStorefrontProductRecord(data) : null;
}
