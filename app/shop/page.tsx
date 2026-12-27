import { Suspense } from "react";
import ShopCatalog from "@/components/ShopCatalog";
import { getStorefrontProducts } from "@/lib/products";

// Shop page reads its catalog from Supabase before rendering the filters and product grid.
export default async function ShopPage() {
  const products = await getStorefrontProducts();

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
