import Link from "next/link";
import { redirect } from "next/navigation";
import EditorialImage from "@/components/EditorialImage";
import { getOrderForCurrentUser } from "@/lib/orders/read";

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const order = await getOrderForCurrentUser(
    orderId,
    `/order-confirmation/${encodeURIComponent(orderId)}`
  );

  if (order && orderId !== order.displayNumber) {
    redirect(`/order-confirmation/${encodeURIComponent(order.displayNumber)}`);
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-10">
        <h1 className="font-serif text-3xl font-normal text-[#6B1E2E] sm:text-4xl">
          Order not found
        </h1>
        <Link
          href="/shop"
          className="mt-7 inline-flex min-h-11 items-center rounded-md bg-[#6B1E2E] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#F2EADF] transition-colors hover:bg-[#541623] lg:min-h-0"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  const customer = order.customer;
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      <div className="border-b border-[#6B1E2E]/45 pb-8 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-[#6B1E2E]">
          Thank you
        </p>
        <h1 className="mt-3 font-serif text-3xl font-normal text-[#6B1E2E] sm:text-4xl">
          Your order is placed
        </h1>
        <p className="mt-3 text-sm text-[#6B1E2E]">
          Order{" "}
          <span className="font-medium text-[#6B1E2E]">
            {order.displayNumber}
          </span>
        </p>
        <p className="mt-2 text-sm text-[#6B1E2E]">
          Estimated delivery: 5 to 7 days
        </p>
      </div>

      <div className="mt-8 grid gap-8 sm:grid-cols-2">
        <section>
          <h2 className="font-serif text-xl text-[#6B1E2E]">Delivery address</h2>
          <address className="mt-3 text-sm not-italic leading-relaxed text-[#6B1E2E]">
            <span className="font-medium text-[#6B1E2E]">
              {customer.fullName}
            </span>
            <br />
            {customer.addressLine}
            <br />
            {customer.city}, {customer.state} {customer.pinCode}
            <br />
            {customer.country}
            <br />
            {customer.phone}
          </address>
        </section>
        <section>
          <h2 className="font-serif text-xl text-[#6B1E2E]">Order total</h2>
          <p className="mt-3 text-sm text-[#6B1E2E]">
            {priceFormatter.format(order.total)}
          </p>
          <p className="mt-1 text-xs text-[#6B1E2E]">
            Payment:{" "}
            {order.paymentStatus[0].toUpperCase() +
              order.paymentStatus.slice(1)}
          </p>
        </section>
      </div>

      <section className="mt-8 border-t border-[#6B1E2E]/45 pt-6">
        <h2 className="font-serif text-xl text-[#6B1E2E]">Items</h2>
        <div className="mt-5 space-y-5">
          {order.items.map((item) => (
            <article
              key={item.id}
              className="grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-4"
            >
              <div className="aspect-[3/4] overflow-hidden rounded-md bg-[#F2EADF]">
                <EditorialImage
                  src={item.image}
                  alt={`${item.name} in ${item.color}`}
                  label={item.name}
                  sizes="72px"
                />
              </div>
              <div className="text-sm text-[#6B1E2E]">
                <h3 className="font-serif text-base text-[#6B1E2E]">
                  {item.name}
                </h3>
                <p className="mt-1 text-xs">
                  Size: {item.size} · Color: {item.color} · Qty: {item.quantity}
                </p>
              </div>
              <p className="text-sm font-medium text-[#6B1E2E]">
                {priceFormatter.format(item.price * item.quantity)}
              </p>
            </article>
          ))}
        </div>
      </section>

      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/shop"
          className="inline-flex min-h-11 items-center justify-center rounded-md bg-[#6B1E2E] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#F2EADF] transition-colors hover:bg-[#541623] lg:min-h-0"
        >
          Continue shopping
        </Link>
        <Link
          href="/orders"
          className="inline-flex min-h-11 items-center justify-center rounded-md border border-[#6B1E2E] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#6B1E2E] transition-colors hover:bg-[#6B1E2E]/5 lg:min-h-0"
        >
          View my orders
        </Link>
      </div>
    </div>
  );
}
