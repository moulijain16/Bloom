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

  const { data: orders, error: orderError } = await supabase
    .from("orders")
    .select("total, payment_method, payment_status, refund_status, status");

  if (orderError) {
    throw new Error(`Unable to load the order dashboard: ${orderError.message}`);
  }

  const products = data;
  const revenue = orders.reduce(
    (total, order) =>
      order.refund_status === "none" &&
      ((order.payment_status === "paid" && order.status !== "cancelled") ||
        (order.payment_method === "cod" && order.status === "delivered"))
        ? total + order.total
        : total,
    0
  );
  const ordersToPack = orders.filter((order) => order.status === "placed").length;
  const lowStockProducts = products.filter((product) => product.stock < 5);
  const categoryCounts = CATEGORIES.map((category) => ({
    category,
    count: products.filter((product) => product.category === category).length,
  }));

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#6B1E2E]/45 pb-5">
        <div>
          <h1 className="font-serif text-3xl font-normal tracking-tight text-[#6B1E2E]">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-[#6B1E2E]">
            A quick view of the Bloom collection.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/orders"
            className="inline-flex min-h-11 items-center justify-center border border-[#6B1E2E] px-5 text-xs uppercase tracking-[0.14em] text-[#6B1E2E] transition-colors hover:bg-[#6B1E2E]/5"
          >
            Manage orders
          </Link>
          <Link
            href="/admin/products"
            className="inline-flex min-h-11 items-center justify-center bg-[#6B1E2E] px-5 text-xs uppercase tracking-[0.14em] text-[#F2EADF] transition-colors hover:bg-[#541623]"
          >
            Manage products
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-5">
        <div className="border border-[#6B1E2E]/45 bg-[#F2EADF] p-5">
          <p className="text-xs uppercase tracking-[0.15em] text-[#6B1E2E]">
            Total products
          </p>
          <p className="mt-3 font-serif text-3xl">{products.length}</p>
        </div>
        {categoryCounts.map(({ category, count }) => (
          <div
            key={category}
            className="border border-[#6B1E2E]/45 bg-[#F2EADF] p-5"
          >
            <p className="text-xs uppercase tracking-[0.15em] text-[#6B1E2E]">
              {category}
            </p>
            <p className="mt-3 font-serif text-3xl">{count}</p>
          </div>
        ))}
        <div className="border border-[#6B1E2E]/45 bg-[#F2EADF] p-5">
          <p className="text-xs uppercase tracking-[0.15em] text-[#6B1E2E]">
            Total orders
          </p>
          <p className="mt-3 font-serif text-3xl">{orders.length}</p>
        </div>
        <div className="border border-[#6B1E2E]/45 bg-[#F2EADF] p-5">
          <p className="text-xs uppercase tracking-[0.15em] text-[#6B1E2E]">
            Revenue
          </p>
          <p className="mt-3 font-serif text-3xl">
            {new Intl.NumberFormat("en-IN", {
              style: "currency",
              currency: "INR",
              maximumFractionDigits: 0,
            }).format(revenue)}
          </p>
          <p className="mt-1 text-xs text-[#6B1E2E]">
            Paid orders and delivered cash on delivery
          </p>
        </div>
        <div className="border border-[#6B1E2E]/45 bg-[#F2EADF] p-5">
          <p className="text-xs uppercase tracking-[0.15em] text-[#6B1E2E]">
            Waiting to be packed
          </p>
          <p className="mt-3 font-serif text-3xl">{ordersToPack}</p>
        </div>
      </div>

      <div className="mt-9">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-serif text-2xl">Stock under 5</h2>
          <span className="text-sm text-[#6B1E2E]">
            {lowStockProducts.length}{" "}
            {lowStockProducts.length === 1 ? "product" : "products"}
          </span>
        </div>
        {lowStockProducts.length > 0 ? (
          <div className="mt-4 divide-y divide-[#6B1E2E]/35 border-y border-[#6B1E2E]/35">
            {lowStockProducts.map((product) => (
              <div
                key={product.id}
                className="flex items-center gap-4 py-3"
              >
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
                <p className="min-w-0 flex-1 truncate text-sm text-[#6B1E2E]">
                  {product.name}
                </p>
                <span className="text-sm text-[#6B1E2E]">
                  {product.stock} left
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 border border-[#6B1E2E]/35 bg-[#F2EADF] px-4 py-5 text-sm text-[#6B1E2E]">
            No products are running low.
          </p>
        )}
      </div>
    </section>
  );
}
