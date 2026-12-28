import type { Metadata } from "next";
import { createPrivateMetadata } from "@/lib/seo";

export const metadata: Metadata = createPrivateMetadata("Return Requests");

export default function ReturnsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
