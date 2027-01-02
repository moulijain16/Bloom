"use client";

import { useState } from "react";
import Link from "next/link";
import type { AdminOrderSummary } from "@/lib/orders/admin";
import {
  ORDER_STATUS_VALUES,
  PAYMENT_STATUS_VALUES,
} from "@/data/orderView";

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

const controlClass =
  "min-h-11 w-full rounded-md border border-[#6B1E2E]/45 bg-[#F2EADF] px-3 text-sm text-[#6B1E2E] outline-none focus:border-[#6B1E2E]";

function titleCase(value: string) {
  return value[0].toUpperCase() + value.slice(1);
}

export default function AdminOrdersTable({
  orders,
}: {
  orders: AdminOrderSummary[];
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");

  const filteredOrders = orders.filter((order) => {
    const searchMatches =
      !query ||
      order.displayNumber.toLowerCase().includes(query.trim().toLowerCase()) ||
      order.customerName.toLowerCase().includes(query.trim().toLowerCase());
    return (
      searchMatches &&
      (!status || order.status === status) &&
      (!paymentStatus || order.paymentStatus === paymentStatus)
    );
  });

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#6B1E2E]/45 pb-5">
        <div>
          <h1 className="font-serif text-3xl font-normal tracking-tight text-[#6B1E2E]">
            Orders
          </h1>
          <p className="mt-2 text-sm text-[#6B1E2E]">
            Review orders and keep their delivery status up to date.
          </p>
        </div>
        <p className="text-sm text-[#6B1E2E]">
          {filteredOrders.length}{" "}
          {filteredOrders.length === 1 ? "order" : "orders"}
        </p>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="sm:col-span-2 lg:col-span-1">
          <span className="sr-only">Search by order number or customer</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search order or customer"
            className={controlClass}
          />
        </label>
        <label>
          <span className="sr-only">Filter by order status</span>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className={controlClass}
          >
            <option value="">All order statuses</option>
            {ORDER_STATUS_VALUES.map((value) => (
              <option key={value} value={value}>
                {titleCase(value)}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Filter by payment status</span>
          <select
            value={paymentStatus}
            onChange={(event) => setPaymentStatus(event.target.value)}
            className={controlClass}
          >
            <option value="">All payment statuses</option>
            {PAYMENT_STATUS_VALUES.map((value) => (
              <option key={value} value={value}>
                {titleCase(value)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {filteredOrders.length === 0 ? (
        <p className="mt-6 border border-[#6B1E2E]/35 bg-[#F2EADF] px-4 py-6 text-sm text-[#6B1E2E]">
          {orders.length === 0
            ? "No orders have been placed yet."
            : "No orders match those filters."}
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto border border-[#6B1E2E]/45">
          <table className="w-full min-w-[850px] border-collapse text-left text-sm">
            <thead className="bg-[#F2EADF] text-xs uppercase tracking-[0.1em] text-[#6B1E2E]">
              <tr>
                <th className="px-4 py-3 font-medium">Order number</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 font-medium">Paid status</th>
                <th className="px-4 py-3 font-medium">Order status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#6B1E2E]/30 bg-[#F2EADF]">
              {filteredOrders.map((order) => (
                <tr
                  key={`${order.displayNumber}-${order.createdAt}`}
                  className="transition-colors hover:bg-[#F2EADF]/70"
                >
                  <td className="px-4 py-4">
                    <Link
                      href={`/admin/orders/${encodeURIComponent(order.displayNumber)}`}
                      className="font-medium text-[#6B1E2E] underline-offset-4 hover:underline"
                    >
                      {order.displayNumber}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-[#6B1E2E]">
                    {dateFormatter.format(new Date(order.createdAt))}
                  </td>
                  <td className="px-4 py-4 text-[#6B1E2E]">
                    {order.customerName}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-[#6B1E2E]">
                    {priceFormatter.format(order.total)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-[#6B1E2E]">
                    {order.paymentMethod === "cod"
                      ? "Cash on delivery"
                      : "Razorpay"}
                  </td>
                  <td className="px-4 py-4 text-[#6B1E2E]">
                    {titleCase(order.paymentStatus)}
                  </td>
                  <td className="px-4 py-4 text-[#6B1E2E]">
                    {titleCase(order.status)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
