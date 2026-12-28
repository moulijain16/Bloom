import "server-only";

import type { ReturnRequestView } from "@/data/orderView";
import { displayOrderNumber } from "@/data/orderView";
import type { ReturnRequestRecord } from "@/lib/supabase/database.types";
import { requireAdmin, requireUser } from "@/lib/supabase/auth";
import type { createClient } from "@/lib/supabase/server";
import { findOrderByNumber } from "@/lib/orders/read";

type UserClient = Awaited<ReturnType<typeof createClient>>;

async function mapReturnRequests(
  supabase: UserClient,
  requests: ReturnRequestRecord[]
): Promise<ReturnRequestView[]> {
  if (requests.length === 0) return [];

  const orderIds = [...new Set(requests.map((request) => request.order_id))];
  const itemIds = [...new Set(requests.map((request) => request.order_item_id))];
  const [{ data: orders, error: orderError }, { data: items, error: itemError }] =
    await Promise.all([
      supabase
        .from("orders")
        .select("id, order_number, full_name")
        .in("id", orderIds),
      supabase
        .from("order_items")
        .select("id, product_name, image, size, color, quantity, line_total")
        .in("id", itemIds),
    ]);

  if (orderError) {
    throw new Error(`Unable to load return order details: ${orderError.message}`);
  }
  if (itemError) {
    throw new Error(`Unable to load return item details: ${itemError.message}`);
  }

  const orderById = new Map(orders.map((order) => [order.id, order]));
  const itemById = new Map(items.map((item) => [item.id, item]));

  return requests.map((request) => {
    const order = orderById.get(request.order_id);
    const item = itemById.get(request.order_item_id);
    if (!order || !item) {
      throw new Error("A return request is missing its order or item details.");
    }
    return {
      id: request.id,
      displayOrderNumber: displayOrderNumber(order.order_number, order.id),
      customerName: order.full_name,
      orderItemId: request.order_item_id,
      type: request.type,
      reason: request.reason,
      details: request.details,
      newSize: request.new_size,
      newColor: request.new_color,
      upiId: request.upi_id,
      status: request.status,
      createdAt: request.created_at,
      itemName: item.product_name,
      itemImage: item.image,
      itemSize: item.size,
      itemColor: item.color,
      quantity: item.quantity,
      lineTotal: item.line_total,
    };
  });
}

export async function getReturnRequestsForCurrentUser(): Promise<
  ReturnRequestView[]
> {
  const { supabase } = await requireUser("/returns");
  const { data, error } = await supabase
    .from("return_requests")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    throw new Error(`Unable to load your return requests: ${error.message}`);
  }
  return mapReturnRequests(supabase, data);
}

export async function getCustomerReturnRequestsForOrder(
  orderNumber: string
): Promise<ReturnRequestView[]> {
  const { supabase } = await requireUser(
    `/orders/${encodeURIComponent(orderNumber)}`
  );
  const order = await findOrderByNumber(supabase, orderNumber);
  if (!order) return [];

  const { data, error } = await supabase
    .from("return_requests")
    .select("*")
    .eq("order_id", order.id)
    .order("created_at", { ascending: false });
  if (error) {
    throw new Error(`Unable to load order return requests: ${error.message}`);
  }
  return mapReturnRequests(supabase, data);
}

export async function getAdminReturnRequestsForOrder(
  supabase: UserClient,
  orderId: string
): Promise<ReturnRequestView[]> {
  const { data, error } = await supabase
    .from("return_requests")
    .select("*")
    .eq("order_id", orderId)
    .order("created_at", { ascending: false });
  if (error) {
    throw new Error(`Unable to load order return requests: ${error.message}`);
  }
  return mapReturnRequests(supabase, data);
}

export async function getAllAdminReturnRequests(): Promise<
  ReturnRequestView[]
> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("return_requests")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    throw new Error(`Unable to load admin return requests: ${error.message}`);
  }
  return mapReturnRequests(supabase, data);
}
