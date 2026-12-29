import type { MetadataRoute } from "next";
import { absoluteSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
  "/admin",
  "/api",
  "/cart",
  "/checkout",
  "/account",
  "/orders",
  "/wishlist",
  "/returns",
  "/login",
  "/signup",
  "/order-confirmation",
],
    },
    sitemap: absoluteSiteUrl("/sitemap.xml"),
  };
}
