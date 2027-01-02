import Link from "next/link";
import { notFound } from "next/navigation";
import ProductForm from "@/app/admin/products/ProductForm";
import { createClient } from "@/lib/supabase/server";

export default async function EditAdminProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`Unable to load the product: ${error.message}`);
  }
  if (!data) notFound();

  return (
    <section>
      <div className="mb-6">
        <Link
          href="/admin/products"
          className="text-xs uppercase tracking-[0.14em] text-[#6B1E2E] hover:underline"
        >
          ← Products
        </Link>
        <h1 className="mt-4 font-serif text-3xl font-normal text-[#6B1E2E]">
          Edit product
        </h1>
      </div>
      <ProductForm product={data} />
    </section>
  );
}
