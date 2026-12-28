import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

export interface RazorpayConfig {
  keyId: string;
  keySecret: string;
}

export function getRazorpayConfig(): RazorpayConfig {
  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new Error("Razorpay server configuration is incomplete.");
  }
  return { keyId, keySecret };
}

export async function createRazorpayOrder(
  amount: number,
  receipt: string,
  config: RazorpayConfig
): Promise<string> {
  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(
        `${config.keyId}:${config.keySecret}`
      ).toString("base64")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount,
      currency: "INR",
      receipt,
    }),
    signal: AbortSignal.timeout(15000),
  });

  const responseBody: unknown = await response.json().catch(() => null);
  if (
    !response.ok ||
    !responseBody ||
    typeof responseBody !== "object" ||
    !("id" in responseBody) ||
    typeof responseBody.id !== "string"
  ) {
    console.error("Razorpay order creation failed.", {
      status: response.status,
      responseBody,
    });
    throw new Error("Unable to start online payment. Please try again.");
  }

  return responseBody.id;
}

export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string,
  keySecret: string
): boolean {
  if (!/^[a-f\d]{64}$/i.test(signature)) return false;

  // Razorpay signs the order ID and payment ID with the account secret.
  const expected = createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest();
  const received = Buffer.from(signature, "hex");

  return (
    received.length === expected.length && timingSafeEqual(received, expected)
  );
}
