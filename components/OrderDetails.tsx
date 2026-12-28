import EditorialImage from "@/components/EditorialImage";
import type { OrderView } from "@/data/orderView";

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

function titleCase(value: string) {
  return value[0].toUpperCase() + value.slice(1);
}

export default function OrderDetails({
  order,
  showCustomerEmail = false,
  showGatewayPaymentId = false,
}: {
  order: OrderView;
  showCustomerEmail?: boolean;
  showGatewayPaymentId?: boolean;
}) {
  return (
    <div className="mt-7 space-y-8">
      <div className="grid gap-6 border-b border-[#B08D57]/45 pb-7 sm:grid-cols-2">
        <section>
          <h2 className="font-serif text-xl text-[#222222]">Delivery address</h2>
          <address className="mt-3 text-sm not-italic leading-relaxed text-[#5C5752]">
            <span className="font-medium text-[#222222]">
              {order.customer.fullName}
            </span>
            <br />
            {order.customer.phone}
            {showCustomerEmail && (
              <>
                <br />
                {order.customer.email}
              </>
            )}
            <br />
            {order.customer.addressLine}
            <br />
            {order.customer.city}, {order.customer.state}{" "}
            {order.customer.pinCode}
            <br />
            {order.customer.country}
          </address>
        </section>

        <section>
          <h2 className="font-serif text-xl text-[#222222]">Payment</h2>
          <dl className="mt-3 space-y-2 text-sm text-[#5C5752]">
            <div className="flex flex-wrap justify-between gap-2">
              <dt>Method</dt>
              <dd className="text-[#222222]">
                {order.paymentMethod === "cod"
                  ? "Cash on delivery"
                  : "Razorpay"}
              </dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <dt>Payment status</dt>
              <dd className="text-[#222222]">
                {titleCase(order.paymentStatus)}
              </dd>
            </div>
            {showGatewayPaymentId && order.razorpayPaymentId && (
              <div className="flex flex-col gap-1 pt-1">
                <dt>Razorpay payment ID</dt>
                <dd className="break-all text-[#222222]">
                  {order.razorpayPaymentId}
                </dd>
              </div>
            )}
          </dl>
        </section>
      </div>

      <section>
        <h2 className="font-serif text-2xl text-[#222222]">Items</h2>
        <div className="mt-4 divide-y divide-[#B08D57]/35 border-y border-[#B08D57]/35">
          {order.items.map((item) => (
            <article
              key={item.id}
              className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-4 py-4 sm:grid-cols-[5rem_minmax(0,1fr)_auto]"
            >
              <div className="aspect-[3/4] overflow-hidden rounded-[2px] bg-[#E5E4E0]">
                <EditorialImage
                  src={item.image}
                  alt={`${item.name} in ${item.color}`}
                  label={item.name}
                  sizes="80px"
                />
              </div>
              <div className="min-w-0 text-sm text-[#5C5752]">
                <h3 className="font-serif text-lg text-[#222222]">
                  {item.name}
                </h3>
                <p className="mt-1">
                  Size: {item.size} · Color: {item.color}
                </p>
                <p className="mt-1">Quantity: {item.quantity}</p>
                <p className="mt-1">
                  {priceFormatter.format(item.price)} each
                </p>
              </div>
              <p className="col-start-2 text-sm font-medium text-[#222222] sm:col-start-3 sm:row-start-1">
                {priceFormatter.format(item.price * item.quantity)}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="max-w-md border-t border-[#B08D57]/45 pt-5">
        <h2 className="font-serif text-xl text-[#222222]">Price details</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between gap-4 text-[#5C5752]">
            <dt>Subtotal</dt>
            <dd>{priceFormatter.format(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-4 text-[#5C5752]">
            <dt>Shipping</dt>
            <dd>
              {order.shipping === 0
                ? "Free"
                : priceFormatter.format(order.shipping)}
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-[#B08D57]/35 pt-3 font-medium text-[#222222]">
            <dt>Total</dt>
            <dd>{priceFormatter.format(order.total)}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}

export function OrderHeading({ order }: { order: OrderView }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#B08D57]/45 pb-5">
      <div className="min-w-0">
        <h1 className="mt-2 break-words font-serif text-3xl font-normal tracking-tight text-[#222222] sm:text-4xl">
          Order details
        </h1>
        <p className="mt-2 text-sm text-[#5C5752]">
          {dateFormatter.format(new Date(order.date))}
        </p>
        <p className="mt-1 text-xs text-[#6E6860]">
          Order no. {order.displayNumber}
        </p>
      </div>
      <p className="text-sm text-[#5C5752]">
        Status:{" "}
        <span className="font-medium text-[#222222]">
          {titleCase(order.status)}
        </span>
      </p>
    </div>
  );
}
