import {
  checkoutErrorResponse,
  createOrderNumber,
  getApiUser,
  getCheckoutRequest,
  prepareCheckout,
  saveOrder,
} from "@/lib/orders/checkout";
import {
  createRazorpayOrder,
  getRazorpayConfig,
} from "@/lib/payments/razorpay";
import { createServiceClient } from "@/lib/supabase/service";

export async function POST(request: Request) {
  try {
    const { supabase, user } = await getApiUser();
    const checkout = await prepareCheckout(
      supabase,
      await getCheckoutRequest(request),
      user
    );
    const serviceClient = createServiceClient();
    const razorpayConfig = getRazorpayConfig();
    const orderNumber = await createOrderNumber(serviceClient);
    const amount = checkout.total * 100;
    if (!Number.isSafeInteger(amount)) {
      return Response.json(
        { error: "The order amount is too large to process." },
        { status: 400 }
      );
    }

    const razorpayOrderId = await createRazorpayOrder(
      amount,
      orderNumber,
      razorpayConfig
    );
    const savedOrder = await saveOrder(
      serviceClient,
      user,
      orderNumber,
      checkout,
      "razorpay",
      razorpayOrderId
    );

    return Response.json({
      keyId: razorpayConfig.keyId,
      razorpayOrderId,
      orderNumber: savedOrder.order_number,
      amount,
      currency: "INR",
      subtotal: checkout.subtotal,
      shipping: checkout.shipping,
      total: checkout.total,
    });
  } catch (error) {
    return checkoutErrorResponse(
      error,
      "Unable to start online payment. Please try again."
    );
  }
}
