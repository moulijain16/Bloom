import type { MetadataRoute } from "next";
import { getStorefrontProducts } from "@/lib/products";
import { absoluteSiteUrl, isIndexingAllowed } from "@/lib/seo";

const publicRoutes = [
  "/",
  "/shop",
  "/about",
  "/contact",
  "/shipping",
  "/faq",
  "/privacy",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isIndexingAllowed()) return [];

  const products = await getStorefrontProducts();
  return [
    ...publicRoutes.map((path) => ({
      url: absoluteSiteUrl(path),
    })),
    ...products.map((product) => ({
      url: absoluteSiteUrl(`/product/${product.slug}`),
    })),
  ];
}
