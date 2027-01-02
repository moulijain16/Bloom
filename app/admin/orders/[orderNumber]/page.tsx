import Link from "next/link";
import { redirect } from "next/navigation";
import AdminOrderStatusForm from "@/components/AdminOrderStatusForm";
import OrderDetails, { OrderHeading } from "@/components/OrderDetails";
import ReturnRequestCard from "@/components/ReturnRequestCard";
import { getAdminOrder } from "@/lib/orders/admin";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const order = await getAdminOrder(orderNumber);

  if (order && orderNumber !== order.displayNumber) {
    redirect(`/admin/orders/${encodeURIComponent(order.displayNumber)}`);
  }

  if (!order) {
    return (
      <section>
        <h1 className="font-serif text-3xl text-[#6B1E2E]">Order not found</h1>
        <Link
          href="/admin/orders"
          className="mt-5 inline-flex min-h-11 items-center text-sm text-[#6B1E2E] underline underline-offset-4"
        >
          Back to orders
        </Link>
      </section>
    );
  }

  return (
    <section>
      <Link
        href="/admin/orders"
        className="inline-flex min-h-11 items-center text-sm text-[#6B1E2E] underline underline-offset-4"
      >
        Back to orders
      </Link>
      <div className="mt-4">
        <OrderHeading order={order} />
      </div>
      <OrderDetails
        order={order}
        showCustomerEmail
        showGatewayPaymentId
      />
      <AdminOrderStatusForm
        orderNumber={order.displayNumber}
        initialStatus={order.status}
      />
      <section className="mt-8 border border-[#6B1E2E]/45 bg-[#F2EADF] p-5 sm:p-6">
        <h2 className="font-serif text-xl text-[#6B1E2E]">
          Cancellation and refund
        </h2>
        <p className="mt-3 text-sm text-[#6B1E2E]">
          Refund status:{" "}
          <span className="font-medium text-[#6B1E2E]">
            {order.refundStatus}
          </span>
        </p>
        {order.cancellationReason && (
          <p className="mt-2 text-sm text-[#6B1E2E]">
            Cancellation reason: {order.cancellationReason}
          </p>
        )}
      </section>
      <section className="mt-8">
        <h2 className="font-serif text-2xl text-[#6B1E2E]">
          Return and exchange requests
        </h2>
        {(order.returnRequests?.length ?? 0) === 0 ? (
          <p className="mt-4 border border-[#6B1E2E]/35 bg-[#F2EADF] px-4 py-5 text-sm text-[#6B1E2E]">
            No return or exchange requests for this order.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {order.returnRequests?.map((request) => (
              <ReturnRequestCard
                key={request.id}
                request={request}
                admin
              />
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
