import { displayOrderNumber } from "@/data/orderView";
import { findOrderByNumber } from "@/lib/orders/read";
import { getRazorpayConfig } from "@/lib/payments/razorpay";
import { createClient } from "@/lib/supabase/server";

interface RouteContext {
  params: Promise<{ orderNumber: string }>;
}

export async function POST(_request: Request, { params }: RouteContext) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError && authError.name !== "AuthSessionMissingError") {
    console.error("Unable to verify pending payment user.", authError);
    return Response.json(
      { error: "Unable to verify your sign-in." },
      { status: 500 }
    );
  }
  if (!user) {
    return Response.json({ error: "Please sign in." }, { status: 401 });
  }

  try {
    const { orderNumber } = await params;
    const order = await findOrderByNumber(supabase, orderNumber);
    if (!order || order.user_id !== user.id) {
      return Response.json({ error: "Order not found." }, { status: 404 });
    }
    if (
      order.payment_method !== "razorpay" ||
      order.payment_status !== "pending" ||
      !order.razorpay_order_id
    ) {
      return Response.json(
        { error: "This order is not awaiting online payment." },
        { status: 409 }
      );
    }

    const amount = order.total * 100;
    if (!Number.isSafeInteger(amount)) {
      return Response.json(
        { error: "The payment amount is invalid." },
        { status: 400 }
      );
    }
    const { keyId } = getRazorpayConfig();

    return Response.json({
      keyId,
      razorpayOrderId: order.razorpay_order_id,
      amount,
      currency: "INR",
      orderNumber: displayOrderNumber(order.order_number, order.id),
      prefill: {
        name: order.full_name,
        email: order.email,
        contact: order.phone,
      },
    });
  } catch (error) {
    console.error("Unable to resume pending payment.", error);
    return Response.json(
      { error: "Unable to continue this payment. Please try again." },
      { status: 500 }
    );
  }
}
