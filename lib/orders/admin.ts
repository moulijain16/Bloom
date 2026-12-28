import "server-only";

import { displayOrderNumber, type OrderView } from "@/data/orderView";
import { findOrderByNumber, mapOrder, readItems } from "@/lib/orders/read";
import { getAdminReturnRequestsForOrder } from "@/lib/orders/returns";
import type { OrderRecord, OrderStatus, PaymentStatus } from "@/lib/supabase/database.types";
import { requireAdmin } from "@/lib/supabase/auth";

export interface AdminOrderSummary {
  displayNumber: string;
  createdAt: string;
  customerName: string;
  total: number;
  paymentMethod: OrderRecord["payment_method"];
  paymentStatus: PaymentStatus;
  status: OrderStatus;
}

export async function getAdminOrderSummaries(): Promise<AdminOrderSummary[]> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("orders")
    .select(
      "order_number, created_at, full_name, total, payment_method, payment_status, status"
    )
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Unable to load admin orders: ${error.message}`);
  }

  return data.map((order) => ({
    displayNumber: displayOrderNumber(order.order_number),
    createdAt: order.created_at,
    customerName: order.full_name,
    total: order.total,
    paymentMethod: order.payment_method,
    paymentStatus: order.payment_status,
    status: order.status,
  }));
}

export async function getAdminOrder(
  orderNumber: string
): Promise<OrderView | null> {
  const { supabase } = await requireAdmin();
  const order = await findOrderByNumber(supabase, orderNumber);
  if (!order) return null;

  const items = await readItems(supabase, [order.id]);
  const view = mapOrder(order, items);
  view.returnRequests = await getAdminReturnRequestsForOrder(supabase, order.id);
  return view;
}
