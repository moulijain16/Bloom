import { Suspense } from "react";
import ShopCatalog from "@/components/ShopCatalog";
import productsData from "@/data/products.json";
import { resolveImage } from "@/data/resolveImage";
import { Product } from "@/data/types";

const rawProducts = productsData as Product[];

// Shop page resolving product image extensions on the server and rendering the catalog.
export default function ShopPage() {
  const products = rawProducts.map((product) => ({
    ...product,
    image: product.image ? resolveImage(product.image) : null,
  }));

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-[#5C5752] sm:px-6 lg:px-10">
          Loading collection...
        </div>
      }
    >
      <ShopCatalog products={products} />
    </Suspense>
  );
}
