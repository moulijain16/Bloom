import type { MetadataRoute } from "next";
import { absoluteSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/cart"],
    },
    sitemap: absoluteSiteUrl("/sitemap.xml"),
  };
}
