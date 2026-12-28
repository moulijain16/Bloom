import type { MetadataRoute } from "next";
import { getStorefrontProducts } from "@/lib/products";
import { absoluteSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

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
