import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import CustomerAccountLayout from "@/components/CustomerAccountLayout";
import CustomerOrderActions from "@/components/CustomerOrderActions";
import OrderDetails, { OrderHeading } from "@/components/OrderDetails";
import OrderProgress from "@/components/OrderProgress";
import { getOrderForCurrentUser } from "@/lib/orders/read";
import { getCustomerReturnRequestsForOrder } from "@/lib/orders/returns";

export default async function CustomerOrderDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const order = await getOrderForCurrentUser(
    orderNumber,
    `/orders/${encodeURIComponent(orderNumber)}`
  );

  if (!order) {
    return (
      <CustomerAccountLayout active="orders">
        <h1 className="font-serif text-3xl font-normal text-[#222222]">
          Order not found
        </h1>
        <p className="mt-3 text-sm text-[#5C5752]">
          This order may not belong to your account.
        </p>
        <Link
          href="/orders"
          className="mt-5 inline-flex min-h-11 items-center text-sm text-[#6B1E2E] underline underline-offset-4"
        >
          Back to my orders
        </Link>
      </CustomerAccountLayout>
    );
  }

  if (orderNumber !== order.displayNumber) {
    redirect(`/orders/${encodeURIComponent(order.displayNumber)}`);
  }

  const returnRequests = await getCustomerReturnRequestsForOrder(
    order.displayNumber
  );
  const deliveredAt = order.deliveredAt
    ? new Date(order.deliveredAt).getTime()
    : Number.NaN;
  const canReturn =
    Number.isFinite(deliveredAt) &&
    Date.now() >= deliveredAt &&
    Date.now() <= deliveredAt + 7 * 24 * 60 * 60 * 1000;

  return (
    <CustomerAccountLayout active="orders">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#6E6860]"
      >
        <Link href="/" className="transition-colors hover:text-[#6B1E2E]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        <Link
          href="/orders"
          className="transition-colors hover:text-[#6B1E2E]"
        >
          My orders
        </Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        <span className="text-[#222222]">Order details</span>
      </nav>

      <div className="mt-6">
        <OrderHeading order={order} />
        <OrderProgress status={order.status} />
        <OrderDetails order={order} />
        <CustomerOrderActions
          orderNumber={order.displayNumber}
          status={order.status}
          paymentMethod={order.paymentMethod}
          canReturn={canReturn}
          items={order.items.map((item) => ({
            id: item.id,
            name: item.name,
            size: item.size,
            color: item.color,
            quantity: item.quantity,
          }))}
          requestedItemIds={returnRequests.map((request) => request.orderItemId)}
        />
      </div>
      <Link
        href="/orders"
        className="mt-8 inline-flex min-h-11 items-center rounded-[2px] border border-[#6B1E2E] px-5 text-xs font-medium uppercase tracking-[0.14em] text-[#6B1E2E] transition-colors hover:bg-[#6B1E2E]/5"
      >
        Back to my orders
      </Link>
    </CustomerAccountLayout>
  );
}
