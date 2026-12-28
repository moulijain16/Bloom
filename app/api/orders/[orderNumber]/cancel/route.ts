import { findOrderByNumber } from "@/lib/orders/read";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";

interface RouteContext {
  params: Promise<{ orderNumber: string }>;
}

export async function POST(request: Request, { params }: RouteContext) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError && authError.name !== "AuthSessionMissingError") {
    console.error("Unable to verify order cancellation user.", authError);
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
      { error: "Please enter a cancellation reason." },
      { status: 400 }
    );
  }
  const reason =
    body && typeof body === "object" && !Array.isArray(body) && "reason" in body
      ? body.reason
      : undefined;
  if (
    typeof reason !== "string" ||
    reason.trim().length < 3 ||
    reason.trim().length > 500
  ) {
    return Response.json(
      { error: "Enter a reason between 3 and 500 characters." },
      { status: 400 }
    );
  }

  try {
    const { orderNumber } = await params;
    const order = await findOrderByNumber(supabase, orderNumber);
    if (!order || order.user_id !== user.id) {
      return Response.json({ error: "Order not found." }, { status: 404 });
    }
    if (order.status !== "placed" && order.status !== "packed") {
      return Response.json(
        { error: "This order can no longer be cancelled." },
        { status: 409 }
      );
    }

    const update = {
      status: "cancelled" as const,
      cancellation_reason: reason.trim(),
      ...(order.payment_status === "paid"
        ? { refund_status: "initiated" as const }
        : {}),
    };
    const { data, error } = await createServiceClient()
      .from("orders")
      .update(update)
      .eq("id", order.id)
      .in("status", ["placed", "packed"])
      .select("status, refund_status")
      .maybeSingle();

    if (error) {
      console.error("Unable to cancel order.", error);
      return Response.json(
        { error: "Unable to cancel the order. Please try again." },
        { status: 500 }
      );
    }
    if (!data) {
      return Response.json(
        { error: "This order can no longer be cancelled." },
        { status: 409 }
      );
    }

    return Response.json({
      status: data.status,
      refundStatus: data.refund_status,
    });
  } catch (error) {
    console.error("Order cancellation failed.", error);
    return Response.json(
      { error: "Unable to cancel the order. Please try again." },
      { status: 500 }
    );
  }
}
