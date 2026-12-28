import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import ProductCard from "@/components/ProductCard";
import ProductDetailView from "@/components/ProductDetailView";
import { Product } from "@/data/types";
import {
  getCanonicalProductSlugFromLegacyId,
  getStorefrontProductBySlug,
  getStorefrontProducts,
} from "@/lib/products";
import { getProductReviews } from "@/lib/reviews";
import { absoluteSiteUrl, createPageMetadata } from "@/lib/seo";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const canonicalSlug = getCanonicalProductSlugFromLegacyId(slug) ?? slug;
  const product = await getStorefrontProductBySlug(canonicalSlug);
  if (!product) {
    return createPageMetadata(
      "Product Not Found",
      "This Bloom piece is no longer available. Browse the current collection.",
      `/product/${canonicalSlug}`
    );
  }

  const metadata = createPageMetadata(
    product.name,
    product.description,
    `/product/${product.slug}`
  );
  metadata.openGraph = {
    ...metadata.openGraph,
    type: "website",
    images: product.image ? [absoluteSiteUrl(product.image)] : undefined,
  };
  return metadata;
}

// Product detail page loading the product and related pieces from Supabase.
export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const canonicalSlug = getCanonicalProductSlugFromLegacyId(slug);
  if (canonicalSlug) redirect(`/product/${canonicalSlug}`);

  const [rawProduct, allProducts] = await Promise.all([
    getStorefrontProductBySlug(slug),
    getStorefrontProducts(),
  ]);

  if (!rawProduct) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:px-10">
        <p className="text-xs uppercase tracking-[0.2em] text-[#6B1E2E]">
          Unavailable
        </p>
        <h1 className="mt-3 font-serif text-3xl font-normal text-[#222222] sm:text-4xl">
          Piece not found
        </h1>
        <p className="mt-3 text-sm text-[#5C5752]">
          The piece you are looking for is no longer available in this edition.
        </p>
        <Link
          href="/shop"
          className="mt-7 inline-flex items-center justify-center rounded-[2px] bg-[#6B1E2E] px-6 py-3 text-xs uppercase tracking-[0.16em] text-[#FAF7F2] transition-colors hover:bg-[#541623]"
        >
          Back to shop
        </Link>
      </div>
    );
  }

  if (!rawProduct.databaseId) {
    throw new Error("The product is missing its database identifier.");
  }
  const reviews = await getProductReviews(rawProduct.databaseId);

  // Prioritize other pieces in the same category, then fill up to 4 cards from the catalog.
  const sameCategory = allProducts.filter(
    (item) =>
      item.category === rawProduct.category && item.slug !== rawProduct.slug
  );
  const otherPieces = allProducts.filter(
    (item) =>
      item.category !== rawProduct.category && item.slug !== rawProduct.slug
  );
  const relatedProducts: Product[] = [...sameCategory, ...otherPieces].slice(
    0,
    4
  );
  const structuredProduct = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: rawProduct.name,
    description: rawProduct.description,
    sku: rawProduct.slug,
    url: absoluteSiteUrl(`/product/${rawProduct.slug}`),
    ...(rawProduct.image
      ? {
          image: [
            ...new Set([
              rawProduct.image,
              ...Object.values(rawProduct.colorImages ?? {}).flat(),
            ]),
         ]
  .filter((path): path is string => Boolean(path))
  .map((path) => absoluteSiteUrl(path)),
        }
      : {}),
    offers: {
      "@type": "Offer",
      url: absoluteSiteUrl(`/product/${rawProduct.slug}`),
      priceCurrency: "INR",
      price: rawProduct.price,
      availability:
        (rawProduct.stock ?? 0) > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
    ...(reviews.reviews.length > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number(reviews.averageRating.toFixed(1)),
            reviewCount: reviews.reviews.length,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredProduct).replace(/</g, "\\u003c"),
        }}
      />
      <ProductDetailView product={rawProduct} reviews={reviews} />

      {/* You may also like */}
      <section className="border-t border-[#B08D57]/45 bg-[#F1EADF] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="border-b border-[#B08D57]/45 pb-5">
            <p className="text-xs uppercase tracking-[0.2em] text-[#6B1E2E]">
              Curated Pairing
            </p>
            <h2 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[#222222]">
              You may also like
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-8">
            {relatedProducts.map((related) => (
              <ProductCard key={related.id} product={related} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
