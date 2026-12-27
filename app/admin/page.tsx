import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

const CATEGORIES = ["Kurtis", "Dresses", "Tops", "Sarees"];

export default async function AdminPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Unable to load the product dashboard: ${error.message}`);
  }

  const products = data;
  const lowStockProducts = products.filter((product) => product.stock < 5);
  const categoryCounts = CATEGORIES.map((category) => ({
    category,
    count: products.filter((product) => product.category === category).length,
  }));

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#B08D57]/45 pb-5">
        <div>
          <h1 className="font-serif text-3xl font-normal tracking-tight text-[#222222]">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-[#5C5752]">
            A quick view of the Bloom collection.
          </p>
        </div>
        <Link
          href="/admin/products"
          className="inline-flex min-h-11 items-center justify-center bg-[#6B1E2E] px-5 text-xs uppercase tracking-[0.14em] text-[#FAF7F2] transition-colors hover:bg-[#541623]"
        >
          Manage products
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="border border-[#B08D57]/45 bg-[#F1EADF] p-5">
          <p className="text-xs uppercase tracking-[0.15em] text-[#5C5752]">
            Total products
          </p>
          <p className="mt-3 font-serif text-3xl">{products.length}</p>
        </div>
        {categoryCounts.map(({ category, count }) => (
          <div
            key={category}
            className="border border-[#B08D57]/45 bg-[#F1EADF] p-5"
          >
            <p className="text-xs uppercase tracking-[0.15em] text-[#5C5752]">
              {category}
            </p>
            <p className="mt-3 font-serif text-3xl">{count}</p>
          </div>
        ))}
      </div>

      <div className="mt-9">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-serif text-2xl">Stock under 5</h2>
          <span className="text-sm text-[#5C5752]">
            {lowStockProducts.length}{" "}
            {lowStockProducts.length === 1 ? "product" : "products"}
          </span>
        </div>
        {lowStockProducts.length > 0 ? (
          <div className="mt-4 divide-y divide-[#B08D57]/35 border-y border-[#B08D57]/35">
            {lowStockProducts.map((product) => (
              <div
                key={product.id}
                className="flex items-center gap-4 py-3"
              >
                <div className="relative h-14 w-12 shrink-0 bg-[#F1EADF]">
                  {product.image && (
                    <Image
                      src={product.image}
                      alt=""
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  )}
                </div>
                <p className="min-w-0 flex-1 truncate text-sm text-[#222222]">
                  {product.name}
                </p>
                <span className="text-sm text-[#6B1E2E]">
                  {product.stock} left
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 border border-[#B08D57]/35 bg-[#F1EADF] px-4 py-5 text-sm text-[#5C5752]">
            No products are running low.
          </p>
        )}
      </div>
    </section>
  );
}
