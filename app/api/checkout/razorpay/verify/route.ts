import {
  checkoutErrorResponse,
  getApiUser,
  getCheckoutRequest,
  CheckoutError,
} from "@/lib/orders/checkout";
import {
  getRazorpayConfig,
  verifyRazorpaySignature,
} from "@/lib/payments/razorpay";
import { createServiceClient } from "@/lib/supabase/service";
import { displayOrderNumber } from "@/data/orderView";

function readPaymentResponse(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new CheckoutError("The payment response is invalid.");
  }
  const response = value as Record<string, unknown>;
  if (
    typeof response.razorpay_order_id !== "string" ||
    !/^order_[a-zA-Z0-9]+$/.test(response.razorpay_order_id) ||
    typeof response.razorpay_payment_id !== "string" ||
    !/^pay_[a-zA-Z0-9]+$/.test(response.razorpay_payment_id) ||
    typeof response.razorpay_signature !== "string"
  ) {
    throw new CheckoutError("The payment response is incomplete.");
  }
  return {
    razorpay_order_id: response.razorpay_order_id,
    razorpay_payment_id: response.razorpay_payment_id,
    razorpay_signature: response.razorpay_signature,
  };
}

export async function POST(request: Request) {
  try {
    const { user } = await getApiUser();
    const payment = readPaymentResponse(await getCheckoutRequest(request));
    const { keySecret } = getRazorpayConfig();
    const serviceClient = createServiceClient();
    const { data: order, error } = await serviceClient
      .from("orders")
      .select(
        "id, order_number, user_id, payment_status, razorpay_order_id, razorpay_payment_id"
      )
      .eq("user_id", user.id)
      .eq("razorpay_order_id", payment.razorpay_order_id)
      .maybeSingle();

    if (error) {
      console.error("Unable to find the payment order.", error);
      throw new CheckoutError("Unable to verify this payment.", 500);
    }
    if (!order || !order.razorpay_order_id) {
      throw new CheckoutError("This payment order was not found.", 404);
    }
    if (
      !verifyRazorpaySignature(
        order.razorpay_order_id,
        payment.razorpay_payment_id,
        payment.razorpay_signature,
        keySecret
      )
    ) {
      throw new CheckoutError("Payment verification failed. Please retry.", 400);
    }

    if (order.payment_status === "paid") {
      if (order.razorpay_payment_id !== payment.razorpay_payment_id) {
        throw new CheckoutError("This order has already been paid.", 409);
      }
      return Response.json({
        orderNumber: displayOrderNumber(order.order_number),
      });
    }
    if (order.payment_status !== "pending") {
      throw new CheckoutError("This order is no longer awaiting payment.", 409);
    }

    const { data: updatedOrder, error: updateError } = await serviceClient
      .from("orders")
      .update({
        payment_status: "paid",
        razorpay_payment_id: payment.razorpay_payment_id,
        razorpay_signature: payment.razorpay_signature,
      })
      .eq("id", order.id)
      .eq("payment_status", "pending")
      .select("order_number")
      .maybeSingle();

    if (updateError) {
      console.error("Unable to mark the order paid.", updateError);
      throw new CheckoutError("Unable to confirm your payment. Please retry.", 500);
    }
    if (!updatedOrder) {
      const { data: latestOrder, error: latestError } = await serviceClient
        .from("orders")
        .select("order_number, payment_status, razorpay_payment_id")
        .eq("id", order.id)
        .maybeSingle();
      if (
        latestError ||
        latestOrder?.payment_status !== "paid" ||
        latestOrder.razorpay_payment_id !== payment.razorpay_payment_id
      ) {
        throw new CheckoutError("Unable to confirm your payment. Please retry.", 409);
      }
      return Response.json({
        orderNumber: displayOrderNumber(latestOrder.order_number),
      });
    }

    return Response.json({
      orderNumber: displayOrderNumber(updatedOrder.order_number),
    });
  } catch (error) {
    return checkoutErrorResponse(
      error,
      "Unable to verify your payment. Your cart has been kept."
    );
  }
}
