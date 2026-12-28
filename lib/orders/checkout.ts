import "server-only";

import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { CustomerDetails } from "@/data/orders";
import type { Database, OrderItemRecord } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

export class CheckoutError extends Error {
  constructor(
    message: string,
    readonly status = 400
  ) {
    super(message);
  }
}

type CheckoutSelection = {
  slug: string;
  size: string;
  color: string;
  quantity: number;
};

export interface PreparedCheckout {
  customer: CustomerDetails;
  items: Omit<OrderItemRecord, "id" | "order_id">[];
  subtotal: number;
  shipping: number;
  total: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

export async function getCheckoutRequest(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new CheckoutError("The checkout request is not valid JSON.");
  }
}

export async function getApiUser() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error && error.name !== "AuthSessionMissingError") {
    console.error("Unable to verify checkout user.", error);
    throw new CheckoutError("Unable to verify your sign-in. Please try again.", 500);
  }
  if (!user) {
    throw new CheckoutError("Please sign in before placing an order.", 401);
  }

  return { supabase, user };
}

function validateCustomerDetails(customer: CustomerDetails): CustomerDetails {
  if (!customer.fullName || customer.fullName.length > 120) {
    throw new CheckoutError("Add your delivery name in your account.");
  }
  if (
    customer.email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)
  ) {
    throw new CheckoutError("Add a valid email to your account.");
  }
  if (!/^\d{10}$/.test(customer.phone)) {
    throw new CheckoutError("Add a 10-digit phone number in your account.");
  }
  if (!customer.addressLine || customer.addressLine.length > 500) {
    throw new CheckoutError("Add your delivery address in your account.");
  }
  if (
    !customer.city ||
    customer.city.length > 100 ||
    !customer.state ||
    customer.state.length > 100
  ) {
    throw new CheckoutError("Complete your delivery address in your account.");
  }
  if (!/^\d{6}$/.test(customer.pinCode)) {
    throw new CheckoutError("Add a 6-digit postal code in your account.");
  }

  return customer;
}

function readSelections(value: unknown): CheckoutSelection[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > 50) {
    throw new CheckoutError("Your cart is empty or contains too many items.");
  }

  return value.map((entry) => {
    if (!isRecord(entry)) {
      throw new CheckoutError("Your cart contains an invalid item.");
    }
    const { slug, size, color, quantity } = entry;
    if (
      typeof slug !== "string" ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
      typeof size !== "string" ||
      size.length > 30 ||
      typeof color !== "string" ||
      color.length > 80 ||
      typeof quantity !== "number" ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > 99
    ) {
      throw new CheckoutError("Your cart contains an invalid item.");
    }
    return { slug, size, color, quantity };
  });
}

export async function prepareCheckout(
  supabase: SupabaseClient<Database>,
  body: unknown,
  user: User
): Promise<PreparedCheckout> {
  if (!isRecord(body)) {
    throw new CheckoutError("The checkout request is incomplete.");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select(
      "full_name, email, phone, address, city, state, postal_code, country, first_name, last_name"
    )
    .eq("id", user.id)
    .maybeSingle();
  if (profileError) {
    console.error("Unable to load the delivery profile.", profileError);
    throw new CheckoutError("Unable to load your delivery details.", 500);
  }
  if (!profile) {
    throw new CheckoutError("Add your delivery address in your account.");
  }

  const customer = validateCustomerDetails({
    fullName:
      profile.full_name.trim() ||
      [profile.first_name, profile.last_name].filter(Boolean).join(" ").trim(),
    email: profile.email.trim() || user.email?.trim() || "",
    phone: profile.phone?.trim() ?? "",
    addressLine: profile.address?.trim() ?? "",
    city: profile.city?.trim() ?? "",
    state: profile.state?.trim() ?? "",
    pinCode: profile.postal_code?.trim() ?? "",
    country: profile.country?.trim() || "India",
  });
  const selections = readSelections(body.items);
  const slugs = [...new Set(selections.map((item) => item.slug))];
  const { data: products, error } = await supabase
    .from("products")
    .select("id, slug, name, price, image, sizes, colors, stock")
    .in("slug", slugs);

  if (error) {
    console.error("Unable to verify checkout products.", error);
    throw new CheckoutError("Unable to check product availability.", 500);
  }

  // Cart prices and labels are ignored; the database is the source of truth.
  const productBySlug = new Map(products.map((product) => [product.slug, product]));
  let subtotal = 0;
  const items: PreparedCheckout["items"] = selections.map((selection) => {
    const product = productBySlug.get(selection.slug);
    if (!product) {
      throw new CheckoutError(
        "A product in your cart is no longer available. Please review your cart.",
        409
      );
    }
    const colors = Array.isArray(product.colors)
      ? product.colors.filter((entry): entry is string => typeof entry === "string")
      : [];
    if (
      !product.sizes.includes(selection.size) ||
      !colors.includes(selection.color)
    ) {
      throw new CheckoutError(
        `${product.name} has an unavailable size or color. Please review your cart.`,
        409
      );
    }
    if (selection.quantity > product.stock) {
      throw new CheckoutError(
        `Only ${product.stock} of ${product.name} are currently available.`,
        409
      );
    }

    const lineTotal = product.price * selection.quantity;
    if (!Number.isSafeInteger(lineTotal)) {
      throw new CheckoutError("The cart total is too large to process.");
    }
    subtotal += lineTotal;
    return {
      product_id: product.id,
      product_slug: product.slug,
      product_name: product.name,
      image: product.image,
      size: selection.size,
      color: selection.color,
      quantity: selection.quantity,
      unit_price: product.price,
      line_total: lineTotal,
    };
  });

  const shipping = subtotal > 1999 ? 0 : 99;
  const total = subtotal + shipping;
  if (!Number.isSafeInteger(total) || total < 1) {
    throw new CheckoutError("The cart total is invalid.");
  }

  return { customer, items, subtotal, shipping, total };
}

export async function createOrderNumber(
  serviceClient: SupabaseClient<Database>
): Promise<string> {
  const { data, error } = await serviceClient.rpc("next_order_number");
  if (error || typeof data !== "string" || !/^BLM-\d+$/.test(data)) {
    console.error("Unable to generate an order number.", error);
    throw new CheckoutError(
      "Unable to create your order number. Apply the latest order SQL and try again.",
      500
    );
  }
  return data;
}

export async function saveOrder(
  serviceClient: SupabaseClient<Database>,
  user: User,
  orderNumber: string,
  checkout: PreparedCheckout,
  paymentMethod: "cod" | "razorpay",
  razorpayOrderId: string | null
) {
  const { customer, items, subtotal, shipping, total } = checkout;
  const { data: order, error } = await serviceClient
    .from("orders")
    .insert({
      order_number: orderNumber,
      user_id: user.id,
      full_name: customer.fullName,
      email: customer.email,
      phone: customer.phone,
      address_line: customer.addressLine,
      city: customer.city,
      state: customer.state,
      pin_code: customer.pinCode,
      country: customer.country,
      payment_method: paymentMethod,
      payment_status: "pending",
      razorpay_order_id: razorpayOrderId,
      razorpay_payment_id: null,
      razorpay_signature: null,
      subtotal,
      shipping,
      total,
      status: "placed",
    })
    .select("id, order_number")
    .single();

  if (error) {
    console.error("Unable to save the new order.", error);
    throw new CheckoutError("Unable to save your order. Please try again.", 500);
  }

  const { error: itemsError } = await serviceClient.from("order_items").insert(
    items.map((item) => ({ ...item, order_id: order.id }))
  );

  if (itemsError) {
    const { error: cleanupError } = await serviceClient
      .from("orders")
      .delete()
      .eq("id", order.id);
    console.error("Unable to save order items.", itemsError);
    if (cleanupError) {
      console.error("Unable to remove the incomplete order.", cleanupError);
    }
    throw new CheckoutError("Unable to save your order items. Please try again.", 500);
  }

  return order;
}

export function checkoutErrorResponse(error: unknown, fallback: string) {
  if (error instanceof CheckoutError) {
    return Response.json({ error: error.message }, { status: error.status });
  }
  console.error(fallback, error);
  return Response.json({ error: fallback }, { status: 500 });
}
