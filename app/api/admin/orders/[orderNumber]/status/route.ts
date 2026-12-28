import { getOwnProfile } from "@/lib/supabase/auth";
import { isOrderStatus } from "@/data/orderView";
import { findOrderByNumber } from "@/lib/orders/read";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

interface RouteContext {
  params: Promise<{ orderNumber: string }>;
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError && authError.name !== "AuthSessionMissingError") {
    console.error("Unable to verify admin order update.", authError);
    return Response.json(
      { error: "Unable to verify your sign-in." },
      { status: 500 }
    );
  }
  if (!user) {
    return Response.json({ error: "Please sign in." }, { status: 401 });
  }

  try {
    const profile = await getOwnProfile(user, supabase);
    if (profile?.role !== "admin") {
      return Response.json({ error: "Admin access is required." }, { status: 403 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "The request is not valid JSON." }, { status: 400 });
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return Response.json({ error: "Choose a valid order status." }, { status: 400 });
    }

    const status = "status" in body ? body.status : undefined;
    if (!isOrderStatus(status)) {
      return Response.json({ error: "Choose a valid order status." }, { status: 400 });
    }

    const { orderNumber } = await params;
    const existingOrder = await findOrderByNumber(supabase, orderNumber);
    if (!existingOrder) {
      return Response.json({ error: "Order not found." }, { status: 404 });
    }

    const serviceClient = createServiceClient();
    const update = {
      status,
      ...(status === "delivered" && !existingOrder.delivered_at
        ? { delivered_at: new Date().toISOString() }
        : {}),
      ...(status === "delivered" && existingOrder.payment_method === "cod"
        ? { payment_status: "paid" as const }
        : {}),
    };
    const { error: updateError } = await serviceClient
      .from("orders")
      .update(update)
      .eq("id", existingOrder.id);

    if (updateError) {
      console.error("Unable to update order status.", updateError);
      return Response.json(
        { error: "Unable to update the order status." },
        { status: 500 }
      );
    }

    return Response.json({ status });
  } catch (error) {
    console.error("Admin order status update failed.", error);
    return Response.json(
      { error: "Unable to update the order status." },
      { status: 500 }
    );
  }
}
