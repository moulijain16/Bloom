"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import EditorialImage from "@/components/EditorialImage";
import { Order, getOrders } from "@/data/orders";

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function OrderConfirmationPage() {
  const params = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    try {
      setOrder(
        getOrders().find((savedOrder) => savedOrder.id === params.orderId) ?? null
      );
    } catch (error) {
      console.error("Unable to load the order.", error);
      setLoadError("We couldn't load this order. Please try again.");
    } finally {
      setIsLoaded(true);
    }
  }, [params.orderId]);

  if (!isLoaded) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-[#5C5752] sm:px-6 lg:px-10">
        Loading your order...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-10">
        <h1 className="font-serif text-3xl font-normal text-[#222222] sm:text-4xl">
          {loadError ? "Unable to load order" : "Order not found"}
        </h1>
        {loadError && <p className="mt-3 text-sm text-[#5C5752]">{loadError}</p>}
        <Link
          href="/shop"
          className="mt-7 inline-flex min-h-11 items-center rounded-[2px] bg-[#6B1E2E] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] transition-colors hover:bg-[#541623] lg:min-h-0"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  const customer = order.customer;
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      <div className="border-b border-[#B08D57]/45 pb-8 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-[#6B1E2E]">
          Thank you
        </p>
        <h1 className="mt-3 font-serif text-3xl font-normal text-[#222222] sm:text-4xl">
          Your order is placed
        </h1>
        <p className="mt-3 text-sm text-[#5C5752]">
          Order <span className="font-medium text-[#222222]">{order.id}</span>
        </p>
        <p className="mt-2 text-sm text-[#5C5752]">
          Estimated delivery: 5 to 7 days
        </p>
      </div>

      <div className="mt-8 grid gap-8 sm:grid-cols-2">
        <section>
          <h2 className="font-serif text-xl text-[#222222]">Delivery address</h2>
          <address className="mt-3 text-sm not-italic leading-relaxed text-[#5C5752]">
            <span className="font-medium text-[#222222]">{customer.fullName}</span>
            <br />
            {customer.addressLine}
            <br />
            {customer.city}, {customer.state} {customer.pinCode}
            <br />
            {customer.phone}
          </address>
        </section>
        <section>
          <h2 className="font-serif text-xl text-[#222222]">Order total</h2>
          <p className="mt-3 text-sm text-[#5C5752]">
            {priceFormatter.format(order.total)}
          </p>
        </section>
      </div>

      <section className="mt-8 border-t border-[#B08D57]/45 pt-6">
        <h2 className="font-serif text-xl text-[#222222]">Items</h2>
        <div className="mt-5 space-y-5">
          {order.items.map((item) => (
            <article
              key={`${item.id}-${item.size}-${item.color}`}
              className="grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-4"
            >
              <div className="aspect-[3/4] overflow-hidden rounded-[2px] bg-[#E5E4E0]">
                <EditorialImage
                  src={item.image}
                  alt={`${item.name} in ${item.color}`}
                  label={item.name}
                  sizes="72px"
                />
              </div>
              <div className="text-sm text-[#5C5752]">
                <h3 className="font-serif text-base text-[#222222]">{item.name}</h3>
                <p className="mt-1 text-xs">
                  Size: {item.size} · Color: {item.color} · Qty: {item.quantity}
                </p>
              </div>
              <p className="text-sm font-medium text-[#222222]">
                {priceFormatter.format(item.price * item.quantity)}
              </p>
            </article>
          ))}
        </div>
      </section>

      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/shop"
          className="inline-flex min-h-11 items-center justify-center rounded-[2px] bg-[#6B1E2E] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] transition-colors hover:bg-[#541623] lg:min-h-0"
        >
          Continue shopping
        </Link>
        <Link
          href="/orders"
          className="inline-flex min-h-11 items-center justify-center rounded-[2px] border border-[#6B1E2E] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#6B1E2E] transition-colors hover:bg-[#6B1E2E]/5 lg:min-h-0"
        >
          View my orders
        </Link>
      </div>
    </div>
  );
}
