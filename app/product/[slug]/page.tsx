import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import ProductDetailView from "@/components/ProductDetailView";
import productsData from "@/data/products.json";
import { resolveImage } from "@/data/resolveImage";
import { Product } from "@/data/types";

const rawProducts = productsData as Product[];

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

// Pre-generates static routes for all catalog products.
export function generateStaticParams() {
  return rawProducts.map((product) => ({ slug: product.slug }));
}

// Resolves all existing colorImages paths on the server and drops colors without existing images.
function resolveProductColorImages(
  colorImages?: Partial<Record<string, string[]>>
): Record<string, string[]> | undefined {
  if (!colorImages) {
    return undefined;
  }

  const resolved: Record<string, string[]> = {};
  for (const [color, paths] of Object.entries(colorImages)) {
    if (!Array.isArray(paths)) {
      continue;
    }

    const existing = paths
      .map((itemPath) => resolveImage(itemPath))
      .filter((itemPath): itemPath is string => itemPath !== null);

    if (existing.length > 0) {
      resolved[color] = existing;
    }
  }

  return Object.keys(resolved).length > 0 ? resolved : undefined;
}

// Product detail page loading a piece by slug with resolved images and related pieces.
export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const rawProduct = rawProducts.find((item) => item.slug === slug);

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

  const product: Product = {
    ...rawProduct,
    image: rawProduct.image ? resolveImage(rawProduct.image) : null,
    colorImages: resolveProductColorImages(rawProduct.colorImages),
  };

  // Prioritize other pieces in the same category, then fill up to 4 cards from the catalog.
  const sameCategory = rawProducts.filter(
    (item) =>
      item.category === rawProduct.category && item.slug !== rawProduct.slug
  );
  const otherPieces = rawProducts.filter(
    (item) =>
      item.category !== rawProduct.category && item.slug !== rawProduct.slug
  );
  const relatedProducts: Product[] = [...sameCategory, ...otherPieces]
    .slice(0, 4)
    .map((item) => ({
      ...item,
      image: item.image ? resolveImage(item.image) : null,
    }));

  return (
    <div>
      <ProductDetailView product={product} />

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
