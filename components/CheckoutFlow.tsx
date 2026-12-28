"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, X } from "lucide-react";
import EditorialImage from "@/components/EditorialImage";
import { useCart } from "@/components/CartContext";
import type { BuyNowSelection, CheckoutProfile } from "@/data/checkout";

interface RazorpayPaymentResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayFailureResponse {
  error?: { description?: string };
}

interface RazorpayOptions {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill: { name: string; email: string; contact: string };
  theme: { color: string };
  modal: { ondismiss: () => void };
  handler: (response: RazorpayPaymentResponse) => void;
}

interface RazorpayInstance {
  open: () => void;
  on: (
    event: "payment.failed",
    handler: (response: RazorpayFailureResponse) => void
  ) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

interface ApiResponse extends Record<string, unknown> {
  error?: string;
}

interface ServerTotals {
  subtotal: number;
  shipping: number;
  total: number;
}

async function readApiResponse(response: Response): Promise<ApiResponse> {
  const body: unknown = await response.json();
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new Error("The server returned an invalid response.");
  }
  return body as ApiResponse;
}

function requireText(body: ApiResponse, field: string): string {
  const value = body[field];
  if (typeof value !== "string" || !value) {
    throw new Error("The server response is incomplete. Please try again.");
  }
  return value;
}

async function loadOnlinePaymentScript(): Promise<void> {
  if (window.Razorpay) return;

  await new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error("Unable to load online payment. Please try again."));
    };
    document.body.appendChild(script);
  });
}

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

interface CheckoutFlowProps {
  profile: CheckoutProfile | null;
  estimatedDelivery: string;
  buyNow?: BuyNowSelection;
}

export default function CheckoutFlow({
  profile,
  estimatedDelivery,
  buyNow,
}: CheckoutFlowProps) {
  const router = useRouter();
  const { items, isLoaded, clearCart, removeFromCart } = useCart();
  const orderPlaced = useRef(false);
  const paymentVerificationStarted = useRef(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "online">("cod");
  const [storageError, setStorageError] = useState("");
  const [redirecting, setRedirecting] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [serverTotals, setServerTotals] = useState<ServerTotals | null>(null);
  const [previewImage, setPreviewImage] = useState<{
    src: string | null;
    alt: string;
  } | null>(null);

  const selectedBuyNowItem = buyNow
    ? items.find(
        (item) =>
          item.slug === buyNow.slug &&
          item.size === buyNow.size &&
          item.color === buyNow.color
      )
    : undefined;
  const reviewItems = buyNow
    ? selectedBuyNowItem
      ? [selectedBuyNowItem]
      : []
    : items;
  const cartSubtotal = reviewItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
  const subtotal = serverTotals?.subtotal ?? cartSubtotal;
  const shipping = serverTotals?.shipping ?? (cartSubtotal > 1999 ? 0 : 99);
  const total = serverTotals?.total ?? subtotal + shipping;
  const hasDeliveryDetails = Boolean(
    profile?.fullName.trim() &&
      profile.phone.trim() &&
      profile.address.trim() &&
      profile.city.trim() &&
      profile.state.trim() &&
      profile.postalCode.trim()
  );

  useEffect(() => {
    if (
      !isLoaded ||
      buyNow ||
      items.length > 0 ||
      orderPlaced.current
    ) {
      return;
    }

    setRedirecting(true);
    const timeout = window.setTimeout(() => router.replace("/cart"), 1600);
    return () => window.clearTimeout(timeout);
  }, [buyNow, isLoaded, items.length, router]);

  function clearPurchasedItems() {
    if (buyNow && selectedBuyNowItem) {
      removeFromCart(
        selectedBuyNowItem.id,
        selectedBuyNowItem.size,
        selectedBuyNowItem.color
      );
    } else {
      clearCart();
    }
  }

  async function handlePlaceOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStorageError("");
    if (!reviewItems.length || !hasDeliveryDetails) return;

    setIsProcessing(true);
    paymentVerificationStarted.current = false;
    try {
      const response = await fetch(
        paymentMethod === "cod"
          ? "/api/checkout/cod"
          : "/api/checkout/razorpay/order",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: reviewItems.map(({ slug, size, color, quantity }) => ({
              slug,
              size,
              color,
              quantity,
            })),
          }),
        }
      );
      const result = await readApiResponse(response);
      if (!response.ok) {
        throw new Error(
          typeof result.error === "string"
            ? result.error
            : "Unable to place your order. Please try again."
        );
      }

      if (paymentMethod === "cod") {
        const orderNumber = requireText(result, "orderNumber");
        orderPlaced.current = true;
        clearPurchasedItems();
        router.push(
          `/order-confirmation/${encodeURIComponent(orderNumber)}`
        );
        return;
      }

      const orderNumber = requireText(result, "orderNumber");
      const onlineOrderId = requireText(result, "razorpayOrderId");
      const keyId = requireText(result, "keyId");
      const amount = result.amount;
      const currency = result.currency;
      if (
        typeof amount !== "number" ||
        typeof currency !== "string" ||
        typeof result.subtotal !== "number" ||
        typeof result.shipping !== "number" ||
        typeof result.total !== "number"
      ) {
        throw new Error("The payment details are incomplete. Please retry.");
      }
      setServerTotals({
        subtotal: result.subtotal,
        shipping: result.shipping,
        total: result.total,
      });

      await loadOnlinePaymentScript();
      if (!window.Razorpay) {
        throw new Error("Unable to open online payment. Please retry.");
      }

      const payment = new window.Razorpay({
        key: keyId,
        order_id: onlineOrderId,
        amount,
        currency,
        name: "Bloom",
        description: `Order ${orderNumber}`,
        prefill: {
          name: profile?.fullName ?? "",
          email: profile?.email ?? "",
          contact: profile?.phone ?? "",
        },
        theme: { color: "#6B1E2E" },
        modal: {
          ondismiss: () => {
            if (orderPlaced.current || paymentVerificationStarted.current) {
              return;
            }
            setIsProcessing(false);
            setStorageError(
              "Payment was not completed. Your cart is saved; you can retry."
            );
          },
        },
        handler: (paymentResponse) => {
          paymentVerificationStarted.current = true;
          void verifyPayment(paymentResponse);
        },
      });

      payment.on("payment.failed", (failure) => {
        paymentVerificationStarted.current = false;
        setIsProcessing(false);
        setStorageError(
          `${failure.error?.description ?? "Payment failed."} Your cart is saved; you can retry.`
        );
      });
      payment.open();
    } catch (error) {
      setStorageError(
        error instanceof Error
          ? error.message
          : "We couldn't complete your order. Please try again."
      );
      setIsProcessing(false);
    }
  }

  async function verifyPayment(payment: RazorpayPaymentResponse) {
    try {
      const response = await fetch("/api/checkout/razorpay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payment),
      });
      const result = await readApiResponse(response);
      if (!response.ok) {
        throw new Error(
          typeof result.error === "string"
            ? result.error
            : "Payment verification failed. Your cart has been kept."
        );
      }

      const orderNumber = requireText(result, "orderNumber");
      orderPlaced.current = true;
      clearPurchasedItems();
      router.push(
        `/order-confirmation/${encodeURIComponent(orderNumber)}`
      );
    } catch (error) {
      setStorageError(
        `${error instanceof Error ? error.message : "Payment verification failed."} Your cart is saved; you can retry.`
      );
      setIsProcessing(false);
    }
  }

  if (!isLoaded) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-[#5C5752] sm:px-6 lg:px-10">
        Loading your checkout...
      </div>
    );
  }

  if (!buyNow && items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 lg:px-10">
        <h1 className="font-serif text-3xl font-normal text-[#222222]">
          Your cart is empty
        </h1>
        <p className="mt-3 text-sm text-[#5C5752]">
          Taking you back to your cart.
        </p>
        {!redirecting && (
          <Link
            href="/cart"
            className="mt-5 inline-flex min-h-11 items-center text-sm text-[#6B1E2E]"
          >
            Return to cart
          </Link>
        )}
      </div>
    );
  }

  const fieldClass =
    "mt-2 w-full rounded-[2px] border border-[#D6CFC3] bg-[#FAF7F2] px-3.5 py-3 text-sm text-[#222222] outline-none transition-colors focus:border-[#6B1E2E]";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#6E6860]"
      >
        <Link href="/" className="transition-colors hover:text-[#6B1E2E]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
        <Link href="/cart" className="transition-colors hover:text-[#6B1E2E]">
          Cart
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
        <span className="text-[#222222]">Checkout</span>
      </nav>

      <h1 className="mt-5 font-serif text-3xl font-normal tracking-tight text-[#222222] sm:text-4xl">
        Checkout
      </h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-16">
        <div className="min-w-0">
          {step === 1 ? (
            <div className="space-y-8">
              <section>
                <p className="text-xs uppercase tracking-[0.16em] text-[#6B1E2E]">
                  Step 1 of 2
                </p>
                <h2 className="mt-2 font-serif text-2xl font-normal text-[#222222]">
                  Review your order
                </h2>
                {reviewItems.length > 0 ? (
                  <div className="mt-5 divide-y divide-[#B08D57]/35 border-y border-[#B08D57]/35">
                    {reviewItems.map((item) => (
                      <article
                        key={`${item.id}-${item.size}-${item.color}`}
                        className="grid grid-cols-[5rem_minmax(0,1fr)] gap-4 py-5 sm:grid-cols-[6rem_minmax(0,1fr)_auto]"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewImage({
                              src: item.image,
                              alt: `${item.name} in ${item.color}`,
                            })
                          }
                          aria-label={`Preview ${item.name}`}
                          className="aspect-[3/4] overflow-hidden rounded-[2px] bg-[#E5E4E0]"
                        >
                          <EditorialImage
                            src={item.image}
                            alt={`${item.name} in ${item.color}`}
                            label={item.name}
                            sizes="96px"
                          />
                        </button>
                        <div className="min-w-0 text-sm text-[#5C5752]">
                          <h3 className="font-serif text-lg text-[#222222]">
                            {item.name}
                          </h3>
                          <p className="mt-1">
                            {priceFormatter.format(item.price)} · Size:{" "}
                            {item.size} · Color: {item.color}
                          </p>
                          <p className="mt-1">Quantity: {item.quantity}</p>
                          <p className="mt-1 text-xs">Sold by Bloom</p>
                        </div>
                        <p className="col-start-2 text-sm font-medium text-[#222222] sm:col-start-3 sm:row-start-1 sm:self-center">
                          {priceFormatter.format(item.price * item.quantity)}
                        </p>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="mt-5 rounded-[2px] border border-[#B08D57]/45 bg-[#F1EADF] p-5 text-sm text-[#5C5752]">
                    This selected item is no longer in your cart. Return to the
                    product page and try again.
                  </p>
                )}
                <p className="mt-4 text-sm text-[#5C5752]">
                  Estimated delivery: {estimatedDelivery} (5 to 7 days from
                  today)
                </p>
              </section>

              <section className="border-t border-[#B08D57]/45 pt-6">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-serif text-2xl font-normal text-[#222222]">
                    Delivery details
                  </h2>
                  {hasDeliveryDetails && (
                    <Link
                      href="/account"
                      className="inline-flex min-h-11 items-center text-sm text-[#6B1E2E] underline underline-offset-4"
                    >
                      Change
                    </Link>
                  )}
                </div>
                {hasDeliveryDetails && profile ? (
                  <address className="mt-4 text-sm not-italic leading-relaxed text-[#5C5752]">
                    <span className="font-medium text-[#222222]">
                      {profile.fullName}
                    </span>
                    <br />
                    {profile.phone}
                    <br />
                    {profile.address}
                    <br />
                    {profile.city}, {profile.state} {profile.postalCode}
                    <br />
                    {profile.country}
                  </address>
                ) : (
                  <div className="mt-4 rounded-[2px] border border-[#B08D57]/45 bg-[#F1EADF] p-5">
                    <p className="text-sm text-[#5C5752]">
                      Add your delivery address
                    </p>
                    <Link
                      href="/account"
                      className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-[#6B1E2E] underline underline-offset-4"
                    >
                      Update your profile
                    </Link>
                  </div>
                )}
              </section>

              <button
                type="button"
                onClick={() => {
                  setStorageError("");
                  setStep(2);
                }}
                disabled={!hasDeliveryDetails || reviewItems.length === 0}
                className="min-h-12 w-full rounded-[2px] bg-[#6B1E2E] px-5 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] transition-colors hover:bg-[#541623] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:min-w-56 lg:min-h-0"
              >
                Continue
              </button>
            </div>
          ) : (
            <form onSubmit={handlePlaceOrder} className="space-y-8">
              <section>
                <p className="text-xs uppercase tracking-[0.16em] text-[#6B1E2E]">
                  Step 2 of 2
                </p>
                <h2 className="mt-2 font-serif text-2xl font-normal text-[#222222]">
                  Choose payment method
                </h2>
                <fieldset className="mt-5 space-y-3">
                  <legend className="sr-only">Payment method</legend>
                  <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-[2px] border border-[#D6CFC3] px-4 text-sm text-[#5C5752]">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === "cod"}
                      onChange={() => setPaymentMethod("cod")}
                      className="h-4 w-4 accent-[#6B1E2E]"
                    />
                    Cash on delivery
                  </label>
                  <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-[2px] border border-[#D6CFC3] px-4 text-sm text-[#5C5752]">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="online"
                      checked={paymentMethod === "online"}
                      onChange={() => setPaymentMethod("online")}
                      className="h-4 w-4 accent-[#6B1E2E]"
                    />
                    Pay online
                  </label>
                </fieldset>
              </section>

              <section className="border-t border-[#B08D57]/45 pt-6">
                <h2 className="font-serif text-xl font-normal text-[#222222]">
                  Delivering to
                </h2>
                {profile && (
                  <p className="mt-3 text-sm leading-relaxed text-[#5C5752]">
                    {profile.fullName} · {profile.phone}
                    <br />
                    {profile.address}, {profile.city}, {profile.state}{" "}
                    {profile.postalCode}
                  </p>
                )}
              </section>

              {storageError && (
                <p role="alert" className="text-sm text-red-700">
                  {storageError}
                </p>
              )}

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    setStorageError("");
                    setStep(1);
                  }}
                  className="inline-flex min-h-12 items-center justify-center rounded-[2px] border border-[#6B1E2E] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#6B1E2E] transition-colors hover:bg-[#6B1E2E]/5"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="min-h-12 flex-1 rounded-[2px] bg-[#6B1E2E] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] transition-colors hover:bg-[#541623] disabled:cursor-wait disabled:opacity-60"
                >
                  {isProcessing
                    ? paymentMethod === "online"
                      ? "Opening payment..."
                      : "Placing order..."
                    : "Place order"}
                </button>
              </div>
            </form>
          )}
        </div>

        <aside className="h-fit rounded-[2px] border border-[#B08D57]/45 bg-[#F1EADF] p-6 sm:p-7">
          <h2 className="font-serif text-2xl font-normal text-[#222222]">
            Order summary
          </h2>
          <div className="mt-5 space-y-3 border-t border-[#B08D57]/45 pt-5 text-sm">
            <div className="flex justify-between gap-4 text-[#5C5752]">
              <span>Subtotal</span>
              <span>{priceFormatter.format(subtotal)}</span>
            </div>
            <div className="flex justify-between gap-4 text-[#5C5752]">
              <span>Shipping</span>
              <span>
                {shipping === 0 ? "Free" : priceFormatter.format(shipping)}
              </span>
            </div>
            <p className="text-xs text-[#6E6860]">
              Free shipping on orders above Rs. 1999
            </p>
          </div>
          <div className="mt-5 flex justify-between gap-4 border-t border-[#B08D57]/45 pt-5 text-sm font-medium text-[#222222]">
            <span>Total</span>
            <span>{priceFormatter.format(total)}</span>
          </div>
        </aside>
      </div>

      {previewImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Product image preview"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewImage(null)}
              aria-label="Close image preview"
              className="absolute right-2 top-2 z-10 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-[#FAF7F2] text-[#222222]"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="aspect-[3/4] max-h-[85vh] overflow-hidden rounded-[2px] bg-[#E5E4E0]">
              <EditorialImage
                src={previewImage.src}
                alt={previewImage.alt}
                label={previewImage.alt}
                sizes="(max-width: 640px) 90vw, 560px"
              />
            </div>
          </div>
        </div>
      )}

      <div className="sr-only" aria-live="polite">
        {redirecting ? "Returning to your cart." : ""}
      </div>
    </div>
  );
}
