import Link from "next/link";
import AdminReturnStatusButton from "@/components/AdminReturnStatusButton";
import ReturnProgress from "@/components/ReturnProgress";
import type { ReturnRequestView } from "@/data/orderView";

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function ReturnRequestCard({
  request,
  admin = false,
}: {
  request: ReturnRequestView;
  admin?: boolean;
}) {
  return (
    <article className="border border-[#B08D57]/45 bg-[#F1EADF] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          {admin ? (
            <Link
              href={`/admin/orders/${encodeURIComponent(request.displayOrderNumber)}`}
              className="text-sm font-medium text-[#6B1E2E] underline underline-offset-4"
            >
              {request.displayOrderNumber}
            </Link>
          ) : (
            <Link
              href={`/orders/${encodeURIComponent(request.displayOrderNumber)}`}
              className="text-sm font-medium text-[#6B1E2E] underline underline-offset-4"
            >
              {request.displayOrderNumber}
            </Link>
          )}
          {admin && (
            <p className="mt-1 text-sm text-[#222222]">{request.customerName}</p>
          )}
        </div>
        <span className="text-xs uppercase tracking-[0.12em] text-[#5C5752]">
          {request.type}
        </span>
      </div>

      <div className="mt-4">
        <p className="text-sm font-medium text-[#222222]">
          {request.itemName}
        </p>
        <p className="mt-1 text-xs text-[#5C5752]">
          Size: {request.itemSize} · Color: {request.itemColor} · Qty:{" "}
          {request.quantity} · {priceFormatter.format(request.lineTotal)}
        </p>
      </div>

      <dl className="mt-4 space-y-2 text-sm text-[#5C5752]">
        <div>
          <dt className="font-medium text-[#222222]">Reason</dt>
          <dd>{request.reason}</dd>
        </div>
        {request.details && (
          <div>
            <dt className="font-medium text-[#222222]">Details</dt>
            <dd>{request.details}</dd>
          </div>
        )}
        {(request.newSize || request.newColor) && (
          <div>
            <dt className="font-medium text-[#222222]">Exchange preference</dt>
            <dd>
              {[request.newSize && `Size: ${request.newSize}`, request.newColor && `Color: ${request.newColor}`]
                .filter(Boolean)
                .join(" · ")}
            </dd>
          </div>
        )}
        {admin && request.upiId && (
          <div>
            <dt className="font-medium text-[#222222]">Refund UPI ID</dt>
            <dd>{request.upiId}</dd>
          </div>
        )}
      </dl>

      <ReturnProgress type={request.type} status={request.status} />
      {admin && (
        <AdminReturnStatusButton
          requestId={request.id}
          type={request.type}
          status={request.status}
        />
      )}
    </article>
  );
}
