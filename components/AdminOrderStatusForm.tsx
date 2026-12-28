"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  isOrderStatus,
  ORDER_STATUS_VALUES,
  type OrderView,
} from "@/data/orderView";

const controlClass =
  "min-h-11 w-full rounded-[2px] border border-[#D6CFC3] bg-[#FAF7F2] px-3 text-sm text-[#222222] outline-none focus:border-[#6B1E2E]";

function titleCase(value: string) {
  return value[0].toUpperCase() + value.slice(1);
}

export default function AdminOrderStatusForm({
  orderNumber,
  initialStatus,
}: {
  orderNumber: string;
  initialStatus: OrderView["status"];
}) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setErrorMessage("");
    setIsSaving(true);

    try {
      const response = await fetch(
        `/api/admin/orders/${encodeURIComponent(orderNumber)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      );
      const result: unknown = await response.json();
      if (!result || typeof result !== "object" || Array.isArray(result)) {
        throw new Error("The server returned an invalid response.");
      }
      const body = result as { error?: unknown };
      if (!response.ok) {
        throw new Error(
          typeof body.error === "string"
            ? body.error
            : "Unable to update the order status."
        );
      }

      setMessage("Order status updated.");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to update the order status."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 border border-[#B08D57]/45 bg-[#F1EADF] p-5 sm:p-6"
    >
      <h2 className="font-serif text-xl text-[#222222]">Update order status</h2>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Order status</span>
          <select
            value={status}
            onChange={(event) => {
              if (isOrderStatus(event.target.value)) {
                setStatus(event.target.value);
              }
            }}
            className={controlClass}
          >
            {ORDER_STATUS_VALUES.map((value) => (
              <option key={value} value={value}>
                {titleCase(value)}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          disabled={isSaving}
          className="min-h-11 rounded-[2px] bg-[#6B1E2E] px-5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF7F2] transition-colors hover:bg-[#541623] disabled:cursor-wait disabled:opacity-60"
        >
          {isSaving ? "Updating..." : "Update status"}
        </button>
      </div>
      {message && (
        <p role="status" className="mt-3 text-sm text-green-800">
          {message}
        </p>
      )}
      {errorMessage && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {errorMessage}
        </p>
      )}
    </form>
  );
}
