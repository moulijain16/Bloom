import "server-only";

import type { OrderItemRecord, OrderRecord } from "@/lib/supabase/database.types";
import { displayOrderNumber, type OrderView } from "@/data/orderView";
import { requireUser } from "@/lib/supabase/auth";
import type { createClient } from "@/lib/supabase/server";

type UserClient = Awaited<ReturnType<typeof createClient>>;

export function mapOrder(
  order: OrderRecord,
  items: OrderItemRecord[]
): OrderView {
  return {
    displayNumber: displayOrderNumber(order.order_number, order.id),
    date: order.created_at,
    customer: {
      fullName: order.full_name,
      email: order.email,
      phone: order.phone,
      addressLine: order.address_line,
      city: order.city,
      state: order.state,
      pinCode: order.pin_code,
      country: order.country,
    },
    paymentMethod: order.payment_method,
    paymentStatus: order.payment_status,
    razorpayPaymentId: order.razorpay_payment_id,
    refundStatus: order.refund_status,
    cancellationReason: order.cancellation_reason,
    deliveredAt: order.delivered_at,
    subtotal: order.subtotal,
    shipping: order.shipping,
    total: order.total,
    status: order.status,
    items: items.map((item) => ({
      id: item.id,
      slug: item.product_slug,
      name: item.product_name,
      image: item.image,
      price: item.unit_price,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
    })),
  };
}

export async function readItems(
  supabase: UserClient,
  orderIds: string[]
): Promise<OrderItemRecord[]> {
  if (orderIds.length === 0) return [];
  const { data, error } = await supabase
    .from("order_items")
    .select("*")
    .in("order_id", orderIds);

  if (error) {
    throw new Error(`Unable to load order items: ${error.message}`);
  }
  return data;
}

export async function getOrdersForCurrentUser(): Promise<OrderView[]> {
  const { supabase } = await requireUser("/orders");
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Unable to load orders: ${error.message}`);
  }

  const items = await readItems(
    supabase,
    data.map((order) => order.id)
  );
  const itemsByOrder = new Map<string, OrderItemRecord[]>();
  for (const item of items) {
    const current = itemsByOrder.get(item.order_id) ?? [];
    current.push(item);
    itemsByOrder.set(item.order_id, current);
  }

  return data.map((order) => mapOrder(order, itemsByOrder.get(order.id) ?? []));
}

export async function getOrderForCurrentUser(
  orderNumber: string,
  returnTo: string
): Promise<OrderView | null> {
  const { supabase } = await requireUser(returnTo);
  const order = await findOrderByNumber(supabase, orderNumber);
  if (!order) return null;

  const items = await readItems(supabase, [order.id]);
  return mapOrder(order, items);
}

export async function findOrderByNumber(
  supabase: UserClient,
  orderNumber: string
): Promise<OrderRecord | null> {
  const { data: directOrder, error: directError } = await supabase
    .from("orders")
    .select("*")
    .eq("order_number", orderNumber)
    .maybeSingle();

  if (directError) {
    throw new Error(`Unable to load the order: ${directError.message}`);
  }
  if (directOrder) return directOrder;

  const suffix = /^BLM-([A-Z0-9]{6})$/i.exec(orderNumber)?.[1];
  if (!suffix) return null;

  const { data: suffixMatches, error: suffixError } = await supabase
    .from("orders")
    .select("*")
    .like("order_number", `%${suffix.toUpperCase()}`)
    .limit(2);
  if (suffixError) {
    throw new Error(`Unable to load the order: ${suffixError.message}`);
  }
  if (suffixMatches.length > 1) {
    throw new Error("This short order number matches more than one order.");
  }
  return suffixMatches[0] ?? null;
}
