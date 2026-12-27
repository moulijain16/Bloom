import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import ProductsManager from "@/app/admin/products/ProductsManager";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Unable to load products: ${error.message}`);
  }

  const { saved } = await searchParams;
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#B08D57]/45 pb-5">
        <div>
          <h1 className="font-serif text-3xl font-normal tracking-tight text-[#222222]">
            Products
          </h1>
          <p className="mt-2 text-sm text-[#5C5752]">
            Add, edit, and manage the Bloom collection.
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex min-h-11 items-center justify-center bg-[#6B1E2E] px-5 text-xs uppercase tracking-[0.14em] text-[#FAF7F2] transition-colors hover:bg-[#541623]"
        >
          Add product
        </Link>
      </div>
      <ProductsManager products={data} saved={saved === "1"} />
    </section>
  );
}
