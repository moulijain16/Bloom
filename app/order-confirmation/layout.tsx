import type { Metadata } from "next";
import { createPrivateMetadata } from "@/lib/seo";

export const metadata: Metadata = createPrivateMetadata("Order Confirmation");

export default function OrderConfirmationLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
