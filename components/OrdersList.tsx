"use client";

import Link from "next/link";
import { ChevronRight, ShoppingBag } from "lucide-react";
import ContinuePaymentButton from "@/components/ContinuePaymentButton";
import type { OrderView } from "@/data/orderView";

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

function titleCase(value: string) {
  return value[0].toUpperCase() + value.slice(1);
}

export default function OrdersList({ orders }: { orders: OrderView[] }) {
  const pendingPayments = orders.filter(
    (order) =>
      order.paymentMethod === "razorpay" && order.paymentStatus === "pending"
  );

  return (
    <div className="min-w-0">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#6E6860]"
      >
        <Link href="/" className="transition-colors hover:text-[#6B1E2E]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        <span className="text-[#222222]">My orders</span>
      </nav>

      <h1 className="mt-5 font-serif text-3xl font-normal tracking-tight text-[#222222] sm:text-4xl">
        My Orders
      </h1>

      {orders.length === 0 ? (
        <div className="mt-8 border-t border-[#B08D57]/45 py-14 text-center">
          <ShoppingBag
            className="mx-auto h-8 w-8 text-[#6B1E2E]"
            strokeWidth={1.25}
            aria-hidden="true"
          />
          <h2 className="mt-5 font-serif text-2xl font-normal text-[#222222]">
            No orders just yet
          </h2>
          <p className="mt-2 text-sm text-[#5C5752]">
            Your past orders will be collected here.
          </p>
          <Link
            href="/shop"
            className="mt-7 inline-flex min-h-11 items-center rounded-[2px] bg-[#6B1E2E] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] transition-colors hover:bg-[#541623]"
          >
            Explore the collection
          </Link>
        </div>
      ) : (
        <div className="mt-6">
          <div className="space-y-3 md:hidden">
            {orders.map((order) => (
              <article
                key={`${order.displayNumber}-${order.date}`}
                className="border border-[#B08D57]/45 bg-[#F1EADF] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="break-words text-sm font-medium text-[#222222]">
                      {order.displayNumber}
                    </h2>
                    <p className="mt-1 text-xs text-[#5C5752]">
                      {dateFormatter.format(new Date(order.date))}
                    </p>
                  </div>
                  <span className="text-sm font-medium text-[#222222]">
                    {priceFormatter.format(order.total)}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#B08D57]/35 pt-3">
                  <span className="text-xs text-[#5C5752]">
                    {titleCase(order.status)}
                  </span>
                  <Link
                    href={`/orders/${encodeURIComponent(order.displayNumber)}`}
                    className="inline-flex min-h-11 items-center px-2 text-xs font-medium uppercase tracking-[0.12em] text-[#6B1E2E] underline underline-offset-4"
                  >
                    View
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="hidden border border-[#B08D57]/45 md:block">
            <table className="w-full min-w-[700px] border-collapse text-left text-sm">
              <thead className="bg-[#F1EADF] text-xs uppercase tracking-[0.1em] text-[#5C5752]">
                <tr>
                  <th className="px-4 py-3 font-medium">Order number</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Payment status</th>
                  <th className="px-4 py-3 font-medium">Delivery status</th>
                  <th className="px-4 py-3 font-medium">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#B08D57]/30 bg-[#FAF7F2]">
                {orders.map((order) => (
                  <tr key={`${order.displayNumber}-${order.date}`}>
                    <td className="whitespace-nowrap px-4 py-4 font-medium text-[#222222]">
                      {order.displayNumber}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-[#5C5752]">
                      {dateFormatter.format(new Date(order.date))}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-[#222222]">
                      {priceFormatter.format(order.total)}
                    </td>
                    <td className="px-4 py-4 text-[#5C5752]">
                      {titleCase(order.paymentStatus)}
                    </td>
                    <td className="px-4 py-4 text-[#5C5752]">
                      {titleCase(order.status)}
                    </td>
                    <td className="px-4 py-4">
                      <Link
                        href={`/orders/${encodeURIComponent(order.displayNumber)}`}
                        className="inline-flex min-h-11 items-center text-xs font-medium uppercase tracking-[0.12em] text-[#6B1E2E] underline underline-offset-4"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {pendingPayments.length > 0 && (
        <section className="mt-9">
          <h2 className="font-serif text-2xl text-[#222222]">
            Pending payments
          </h2>
          <div className="mt-4 space-y-3">
            {pendingPayments.map((order) => (
              <article
                key={`${order.displayNumber}-${order.date}`}
                className="flex flex-col justify-between gap-3 border border-[#B08D57]/45 bg-[#F1EADF] p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-medium text-[#222222]">
                    {order.displayNumber}
                  </p>
                  <p className="mt-1 text-xs text-[#5C5752]">
                    {dateFormatter.format(new Date(order.date))} ·{" "}
                    {priceFormatter.format(order.total)}
                  </p>
                </div>
                <ContinuePaymentButton orderNumber={order.displayNumber} />
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
