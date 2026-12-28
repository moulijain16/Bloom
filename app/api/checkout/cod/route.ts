import {
  checkoutErrorResponse,
  createOrderNumber,
  getApiUser,
  getCheckoutRequest,
  prepareCheckout,
  saveOrder,
} from "@/lib/orders/checkout";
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
    const orderNumber = await createOrderNumber(serviceClient);
    const order = await saveOrder(
      serviceClient,
      user,
      orderNumber,
      checkout,
      "cod",
      null
    );

    return Response.json({
      orderNumber: order.order_number,
      subtotal: checkout.subtotal,
      shipping: checkout.shipping,
      total: checkout.total,
    });
  } catch (error) {
    return checkoutErrorResponse(error, "Unable to place your order. Please try again.");
  }
}
