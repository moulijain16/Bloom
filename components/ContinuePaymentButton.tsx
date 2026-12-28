"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface PaymentFailure {
  error?: { description?: string };
}

interface PaymentResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface PaymentOptions {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  prefill: { name: string; email: string; contact: string };
  theme: { color: string };
  modal: { ondismiss: () => void };
  handler: (response: PaymentResponse) => void;
}

interface PaymentInstance {
  open: () => void;
  on: (event: "payment.failed", handler: (failure: PaymentFailure) => void) => void;
}

interface PaymentWindow extends Window {
  Razorpay?: new (options: PaymentOptions) => PaymentInstance;
}

interface ApiResult {
  error?: string;
  keyId?: string;
  razorpayOrderId?: string;
  amount?: number;
  currency?: string;
  orderNumber?: string;
  prefill?: { name: string; email: string; contact: string };
}

async function loadPaymentScript(paymentWindow: PaymentWindow) {
  if (paymentWindow.Razorpay) return;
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

async function readResult(response: Response): Promise<ApiResult> {
  const body: unknown = await response.json();
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new Error("The server returned an invalid response.");
  }
  return body as ApiResult;
}

export default function ContinuePaymentButton({
  orderNumber,
}: {
  orderNumber: string;
}) {
  const router = useRouter();
  const [isOpening, setIsOpening] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function verifyPayment(payment: PaymentResponse) {
    try {
      const response = await fetch("/api/checkout/razorpay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payment),
      });
      const result = await readResult(response);
      if (!response.ok || !result.orderNumber) {
        throw new Error(
          result.error ?? "Unable to verify payment. Please try again."
        );
      }
      router.push(
        `/order-confirmation/${encodeURIComponent(result.orderNumber)}`
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to verify payment. Please try again."
      );
      setIsOpening(false);
    }
  }

  async function continuePayment() {
    setErrorMessage("");
    setIsOpening(true);
    try {
      const response = await fetch(
        `/api/orders/${encodeURIComponent(orderNumber)}/continue-payment`,
        { method: "POST" }
      );
      const result = await readResult(response);
      if (
        !response.ok ||
        !result.keyId ||
        !result.razorpayOrderId ||
        !result.orderNumber ||
        typeof result.amount !== "number" ||
        !result.currency ||
        !result.prefill
      ) {
        throw new Error(
          result.error ?? "Unable to continue this payment. Please try again."
        );
      }

      const paymentWindow = window as PaymentWindow;
      await loadPaymentScript(paymentWindow);
      if (!paymentWindow.Razorpay) {
        throw new Error("Unable to open online payment. Please try again.");
      }

      const payment = new paymentWindow.Razorpay({
        key: result.keyId,
        order_id: result.razorpayOrderId,
        amount: result.amount,
        currency: result.currency,
        name: "Bloom",
        description: `Order ${result.orderNumber}`,
        prefill: result.prefill,
        theme: { color: "#6B1E2E" },
        modal: {
          ondismiss: () => setIsOpening(false),
        },
        handler: (paymentResponse) => void verifyPayment(paymentResponse),
      });
      payment.on("payment.failed", (failure) => {
        setErrorMessage(
          failure.error?.description ??
            "Payment was not completed. You can try again."
        );
        setIsOpening(false);
      });
      payment.open();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to continue this payment. Please try again."
      );
      setIsOpening(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={continuePayment}
        disabled={isOpening}
        className="min-h-11 rounded-[2px] border border-[#6B1E2E] px-4 text-xs font-medium uppercase tracking-[0.12em] text-[#6B1E2E] transition-colors hover:bg-[#6B1E2E] hover:text-[#FAF7F2] disabled:opacity-60"
      >
        {isOpening ? "Opening..." : "Continue payment"}
      </button>
      {errorMessage && (
        <p role="alert" className="mt-2 max-w-xs text-xs text-red-700">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
