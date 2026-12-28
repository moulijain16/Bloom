import type { Metadata } from "next";

const INDEXING_ALLOWED = process.env.ALLOW_INDEXING === "true";

export function getSiteOrigin(): string {
  const configuredUrl = process.env.SITE_URL?.trim();
  if (!configuredUrl) return "http://localhost:3000";

  try {
    return new URL(configuredUrl).origin;
  } catch {
    throw new Error("SITE_URL must be a valid absolute URL.");
  }
}

export function isIndexingAllowed(): boolean {
  return INDEXING_ALLOWED;
}

export function absoluteSiteUrl(path: string): string {
  return new URL(path, getSiteOrigin()).toString();
}

export function createPageMetadata(
  title: string,
  description: string,
  path: string
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: { index: INDEXING_ALLOWED, follow: INDEXING_ALLOWED },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "Bloom",
      locale: "en_IN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export function createPrivateMetadata(title: string): Metadata {
  return {
    title,
    description: `${title} for your Bloom account.`,
    robots: { index: false, follow: false },
  };
}
