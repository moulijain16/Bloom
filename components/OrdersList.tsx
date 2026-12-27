"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, ShoppingBag } from "lucide-react";
import { Order, getOrders } from "@/data/orders";

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function OrdersList() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    try {
      setOrders(getOrders());
    } catch (error) {
      console.error("Unable to load saved orders.", error);
      setLoadError("We couldn't load your orders. Please refresh and try again.");
    } finally {
      setIsLoaded(true);
    }
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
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

      {!isLoaded ? (
        <p className="mt-10 text-sm text-[#5C5752]">Loading your orders...</p>
      ) : loadError ? (
        <p role="alert" className="mt-10 text-sm text-red-700">
          {loadError}
        </p>
      ) : orders.length === 0 ? (
        <div className="mt-10 border-t border-[#B08D57]/45 py-16 text-center">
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
            className="mt-7 inline-flex min-h-11 items-center rounded-[2px] bg-[#6B1E2E] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] transition-colors hover:bg-[#541623] lg:min-h-0"
          >
            Explore the collection
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-[2px] border border-[#B08D57]/45 bg-[#F1EADF] p-5 sm:p-7"
            >
              <div className="flex flex-col justify-between gap-3 border-b border-[#B08D57]/35 pb-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-serif text-xl text-[#222222]">
                    Order {order.id}
                  </h2>
                  <p className="mt-1 text-xs text-[#6E6860]">
                    {new Date(order.date).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="text-sm text-[#5C5752] sm:text-right">
                  <p>
                    Status:{" "}
                    <span className="text-[#222222]">{order.status}</span>
                  </p>
                  <p className="mt-1 font-medium text-[#222222]">
                    {priceFormatter.format(order.total)}
                  </p>
                </div>
              </div>
              <ul className="mt-4 space-y-2 text-sm text-[#5C5752]">
                {order.items.map((item) => (
                  <li
                    key={`${item.id}-${item.size}-${item.color}`}
                    className="flex flex-wrap justify-between gap-x-4 gap-y-1"
                  >
                    <span>
                      {item.name} · {item.size} · {item.color} × {item.quantity}
                    </span>
                    <span className="text-[#222222]">
                      {priceFormatter.format(item.price * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
