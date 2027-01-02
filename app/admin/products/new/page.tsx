import Link from "next/link";
import ProductForm from "@/app/admin/products/ProductForm";

export default function NewAdminProductPage() {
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
          Add product
        </h1>
      </div>
      <ProductForm />
    </section>
  );
}
