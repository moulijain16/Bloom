"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { ProductRecord } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/client";

export default function ProductsManager({
  products,
  saved,
}: {
  products: ProductRecord[];
  saved: boolean;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return products;
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(normalized) ||
        product.category.toLowerCase().includes(normalized) ||
        product.slug.toLowerCase().includes(normalized)
    );
  }, [products, query]);

  async function deleteProduct(product: ProductRecord) {
    if (
      !window.confirm(
        `Delete “${product.name}”? This action cannot be undone.`
      )
    ) {
      return;
    }

    setDeletingId(product.id);
    setErrorMessage("");
    const supabase = createClient();
    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", product.id);

    if (error) {
      setErrorMessage(`Unable to delete product: ${error.message}`);
      setDeletingId(null);
      return;
    }

    setDeletingId(null);
    router.refresh();
  }

  return (
    <div className="mt-6">
      {saved && (
        <p
          role="status"
          className="mb-5 border border-[#6B1E2E]/45 bg-[#F2EADF] px-4 py-3 text-sm text-[#6B1E2E]"
        >
          Product saved
        </p>
      )}
      {errorMessage && (
        <p role="alert" className="mb-5 text-sm text-maroon">
          {errorMessage}
        </p>
      )}
      <label className="block max-w-md">
        <span className="mb-2 block text-xs uppercase tracking-[0.14em] text-[#6B1E2E]">
          Search products
        </span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name, slug, or category"
          className="min-h-11 w-full border border-[#6B1E2E]/45 bg-transparent px-3 text-sm text-[#6B1E2E] outline-none focus:border-[#6B1E2E]"
        />
      </label>

      <div className="mt-5 overflow-x-auto border-y border-[#6B1E2E]/45">
        <table className="w-full min-w-[700px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#6B1E2E]/35 text-xs uppercase tracking-[0.13em] text-[#6B1E2E]">
              <th className="py-3 pr-4 font-medium">Product</th>
              <th className="py-3 pr-4 font-medium">Category</th>
              <th className="py-3 pr-4 font-medium">Price</th>
              <th className="py-3 pr-4 font-medium">Stock</th>
              <th className="py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#6B1E2E]/25">
            {filteredProducts.map((product) => (
              <tr key={product.id}>
                <td className="py-3 pr-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative h-14 w-12 shrink-0 bg-[#F2EADF]">
                      {product.image && (
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <span className="max-w-[220px] truncate">{product.name}</span>
                  </div>
                </td>
                <td className="py-3 pr-4 text-[#6B1E2E]">{product.category}</td>
                <td className="py-3 pr-4">₹{product.price.toLocaleString("en-IN")}</td>
                <td className="py-3 pr-4">{product.stock}</td>
                <td className="py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <Link
                      href={`/admin/products/${product.id}/edit`}
                      className="inline-flex min-h-11 items-center border border-[#6B1E2E]/60 px-3 text-xs uppercase tracking-[0.1em] hover:text-[#6B1E2E]"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      disabled={deletingId === product.id}
                      onClick={() => void deleteProduct(product)}
                      className="min-h-11 border border-[#6B1E2E]/60 px-3 text-xs uppercase tracking-[0.1em] text-[#6B1E2E] hover:bg-[#F2EADF] disabled:opacity-50"
                    >
                      {deletingId === product.id ? "Deleting…" : "Delete"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan={5} className="py-10 text-center text-sm text-[#6B1E2E]">
                  {products.length === 0
                    ? "No products yet. Add the first product to get started."
                    : "No products match that search."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
