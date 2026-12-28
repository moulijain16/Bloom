"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ReturnRequestType, ReturnStatus } from "@/lib/supabase/database.types";

const NEXT_STATUS: Record<
  ReturnRequestType,
  Partial<Record<ReturnStatus, ReturnStatus>>
> = {
  return: {
    requested: "approved",
    approved: "picked_up",
    picked_up: "received",
    received: "refunded",
  },
  exchange: {
    requested: "approved",
    approved: "picked_up",
    picked_up: "new_item_shipped",
    new_item_shipped: "completed",
  },
};

function statusLabel(status: ReturnStatus) {
  return status
    .split("_")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

export default function AdminReturnStatusButton({
  requestId,
  type,
  status,
}: {
  requestId: string;
  type: ReturnRequestType;
  status: ReturnStatus;
}) {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const nextStatus = NEXT_STATUS[type][status];

  if (!nextStatus) return null;

  async function advanceStatus() {
    setErrorMessage("");
    setIsSaving(true);
    try {
      const response = await fetch(
        `/api/admin/returns/${encodeURIComponent(requestId)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      const body: unknown = await response.json();
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        throw new Error("The server returned an invalid response.");
      }
      const result = body as { error?: unknown };
      if (!response.ok) {
        throw new Error(
          typeof result.error === "string"
            ? result.error
            : "Unable to update the request."
        );
      }
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to update the request."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={advanceStatus}
        disabled={isSaving}
        className="min-h-11 rounded-[2px] border border-[#6B1E2E] px-4 text-xs font-medium uppercase tracking-[0.12em] text-[#6B1E2E] transition-colors hover:bg-[#6B1E2E]/5 disabled:opacity-60"
      >
        {isSaving ? "Updating..." : `Mark ${statusLabel(nextStatus)}`}
      </button>
      {errorMessage && (
        <p role="alert" className="mt-2 text-xs text-red-700">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
