import { findOrderByNumber } from "@/lib/orders/read";
import { createClient } from "@/lib/supabase/server";
import type { ReturnRequestType } from "@/lib/supabase/database.types";

interface RouteContext {
  params: Promise<{ orderNumber: string }>;
}

interface SelectedItem {
  orderItemId: string;
  newSize?: string;
  newColor?: string;
}

function isUuid(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value
    )
  );
}

function isReturnType(value: unknown): value is ReturnRequestType {
  return value === "return" || value === "exchange";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

export async function POST(request: Request, { params }: RouteContext) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError && authError.name !== "AuthSessionMissingError") {
    console.error("Unable to verify return request user.", authError);
    return Response.json(
      { error: "Unable to verify your sign-in." },
      { status: 500 }
    );
  }
  if (!user) {
    return Response.json({ error: "Please sign in." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "Complete the return request form." },
      { status: 400 }
    );
  }
  if (!isRecord(body) || !isReturnType(body.type)) {
    return Response.json(
      { error: "Choose return or exchange." },
      { status: 400 }
    );
  }

  const type = body.type;
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  const details = typeof body.details === "string" ? body.details.trim() : "";
  const upiId = typeof body.upiId === "string" ? body.upiId.trim() : "";
  if (!reason || reason.length > 250 || details.length > 1000) {
    return Response.json(
      { error: "Enter a reason and keep details under 1,000 characters." },
      { status: 400 }
    );
  }
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 50) {
    return Response.json(
      { error: "Choose at least one item." },
      { status: 400 }
    );
  }

  const selectedItems: SelectedItem[] = [];
  for (const entry of body.items) {
    if (!isRecord(entry) || !isUuid(entry.orderItemId)) {
      return Response.json(
        { error: "One of the selected items is invalid." },
        { status: 400 }
      );
    }
    const newSize =
      typeof entry.newSize === "string" ? entry.newSize.trim() : "";
    const newColor =
      typeof entry.newColor === "string" ? entry.newColor.trim() : "";
    if (
      type === "exchange" &&
      (!newSize && !newColor ||
        newSize.length > 30 ||
        newColor.length > 80)
    ) {
      return Response.json(
        { error: "For each exchange item, enter a new size or color." },
        { status: 400 }
      );
    }
    selectedItems.push({
      orderItemId: entry.orderItemId,
      newSize: newSize || undefined,
      newColor: newColor || undefined,
    });
  }

  if (new Set(selectedItems.map((item) => item.orderItemId)).size !== selectedItems.length) {
    return Response.json(
      { error: "Do not select the same item more than once." },
      { status: 400 }
    );
  }
  try {
    const { orderNumber } = await params;
    const order = await findOrderByNumber(supabase, orderNumber);
    if (!order || order.user_id !== user.id) {
      return Response.json({ error: "Order not found." }, { status: 404 });
    }
    if (order.status !== "delivered" || !order.delivered_at) {
      return Response.json(
        { error: "Returns and exchanges are available after delivery." },
        { status: 409 }
      );
    }
    const deliveredAt = new Date(order.delivered_at).getTime();
    if (
      !Number.isFinite(deliveredAt) ||
      Date.now() < deliveredAt ||
      Date.now() > deliveredAt + 7 * 24 * 60 * 60 * 1000
    ) {
      return Response.json(
        { error: "The 7-day return window has closed." },
        { status: 409 }
      );
    }
    if (
      type === "return" &&
      order.payment_method === "cod" &&
      !/^[\w.-]{2,256}@[\w.-]{2,64}$/.test(upiId)
    ) {
      return Response.json(
        { error: "Enter a valid UPI ID for the COD refund." },
        { status: 400 }
      );
    }

    const itemIds = selectedItems.map((item) => item.orderItemId);
    const { data: orderItems, error: itemsError } = await supabase
      .from("order_items")
      .select("id")
      .eq("order_id", order.id)
      .in("id", itemIds);
    if (itemsError) {
      console.error("Unable to verify return order items.", itemsError);
      return Response.json(
        { error: "Unable to verify the selected items." },
        { status: 500 }
      );
    }
    if (orderItems.length !== itemIds.length) {
      return Response.json(
        { error: "One of the selected items does not belong to this order." },
        { status: 400 }
      );
    }

    const { data: existingRequests, error: requestError } = await supabase
      .from("return_requests")
      .select("order_item_id")
      .eq("order_id", order.id)
      .in("order_item_id", itemIds);
    if (requestError) {
      console.error("Unable to check existing return requests.", requestError);
      return Response.json(
        { error: "Unable to verify existing requests." },
        { status: 500 }
      );
    }
    if (existingRequests.length > 0) {
      return Response.json(
        { error: "A request already exists for one of these items." },
        { status: 409 }
      );
    }

    const selectedById = new Map(
      selectedItems.map((item) => [item.orderItemId, item])
    );
    const { error: insertError } = await supabase.from("return_requests").insert(
      orderItems.map((item) => {
        const selected = selectedById.get(item.id);
        return {
          order_id: order.id,
          order_item_id: item.id,
          type,
          reason,
          details,
          new_size: type === "exchange" ? selected?.newSize ?? null : null,
          new_color: type === "exchange" ? selected?.newColor ?? null : null,
          upi_id: type === "return" && order.payment_method === "cod" ? upiId : null,
          status: "requested" as const,
        };
      })
    );
    if (insertError) {
      console.error("Unable to create return request.", insertError);
      return Response.json(
        { error: "Unable to submit the request. Please try again." },
        { status: 500 }
      );
    }

    return Response.json({ created: orderItems.length });
  } catch (error) {
    console.error("Return request submission failed.", error);
    return Response.json(
      { error: "Unable to submit the request. Please try again." },
      { status: 500 }
    );
  }
}
