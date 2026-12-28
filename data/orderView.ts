import type { CustomerDetails } from "@/data/orders";
import type {
  OrderStatus,
  PaymentStatus,
  RefundStatus,
  ReturnStatus,
  ReturnRequestType,
} from "@/lib/supabase/database.types";

export const ORDER_STATUS_VALUES = [
  "placed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
] as const satisfies readonly OrderStatus[];

export const PAYMENT_STATUS_VALUES = [
  "pending",
  "paid",
  "failed",
  "refunded",
] as const satisfies readonly PaymentStatus[];

export function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === "string" &&
    ORDER_STATUS_VALUES.some((status) => status === value)
  );
}

export function displayOrderNumber(
  orderNumber: string | null | undefined,
  fallbackId?: string
): string {
  const source = orderNumber?.trim() || fallbackId?.trim() || "";
  if (!source) return "BLM-UNKNOWN";
  if (/^BLM-\d{1,6}$/.test(source)) return source;
  return `BLM-${source.replace(/^BLM-/i, "").slice(-6).toUpperCase()}`;
}

export interface OrderView {
  displayNumber: string;
  date: string;
  customer: CustomerDetails;
  paymentMethod: "cod" | "razorpay";
  paymentStatus: PaymentStatus;
  razorpayPaymentId: string | null;
  refundStatus: RefundStatus;
  cancellationReason: string | null;
  deliveredAt: string | null;
  subtotal: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  items: {
    id: string;
    slug: string;
    name: string;
    image: string | null;
    price: number;
    size: string;
    color: string;
    quantity: number;
  }[];
  returnRequests?: ReturnRequestView[];
}

export interface ReturnRequestView {
  id: string;
  displayOrderNumber: string;
  customerName: string;
  orderItemId: string;
  type: ReturnRequestType;
  reason: string;
  details: string;
  newSize: string | null;
  newColor: string | null;
  upiId: string | null;
  status: ReturnStatus;
  createdAt: string;
  itemName: string;
  itemImage: string | null;
  itemSize: string;
  itemColor: string;
  quantity: number;
  lineTotal: number;
}
