"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { ReturnRequestType } from "@/lib/supabase/database.types";

interface OrderLine {
  id: string;
  name: string;
  size: string;
  color: string;
  quantity: number;
}

type ExchangePreference = {
  newSize: string;
  newColor: string;
};

const fieldClass =
  "mt-2 min-h-11 w-full rounded-[2px] border border-[#D6CFC3] bg-[#FAF7F2] px-3.5 py-3 text-sm text-[#222222] outline-none focus:border-[#6B1E2E]";

export default function CustomerOrderActions({
  orderNumber,
  status,
  paymentMethod,
  canReturn,
  items,
  requestedItemIds,
}: {
  orderNumber: string;
  status: string;
  paymentMethod: "cod" | "razorpay";
  canReturn: boolean;
  items: OrderLine[];
  requestedItemIds: string[];
}) {
  const router = useRouter();
  const [cancelReason, setCancelReason] = useState("");
  const [requestType, setRequestType] = useState<ReturnRequestType>("return");
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [upiId, setUpiId] = useState("");
  const [selectedItems, setSelectedItems] = useState<string[]>(
    items
      .filter((item) => !requestedItemIds.includes(item.id))
      .map((item) => item.id)
  );
  const [preferences, setPreferences] = useState<
    Record<string, ExchangePreference>
  >({});
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [showCancelForm, setShowCancelForm] = useState(false);
  const [showReturnForm, setShowReturnForm] = useState(false);

  async function readError(response: Response) {
    const body: unknown = await response.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) return "";
    return "error" in body && typeof body.error === "string" ? body.error : "";
  }

  async function submitCancellation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setIsSaving(true);
    try {
      const response = await fetch(
        `/api/orders/${encodeURIComponent(orderNumber)}/cancel`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reason: cancelReason }),
        }
      );
      const error = await readError(response);
      if (!response.ok) {
        throw new Error(error || "Unable to cancel the order.");
      }
      setSuccessMessage("Your order has been cancelled.");
      setShowCancelForm(false);
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to cancel the order."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function submitReturnRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    if (selectedItems.length === 0) {
      setErrorMessage("Choose at least one item.");
      return;
    }
    if (
      requestType === "exchange" &&
      selectedItems.some((id) => {
        const preference = preferences[id];
        return !preference?.newSize.trim() && !preference?.newColor.trim();
      })
    ) {
      setErrorMessage("For each exchange item, enter a new size or color.");
      return;
    }
    if (requestType === "return" && paymentMethod === "cod" && !upiId.trim()) {
      setErrorMessage("Enter a UPI ID for the COD refund.");
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch(
        `/api/orders/${encodeURIComponent(orderNumber)}/returns`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: requestType,
            reason,
            details,
            upiId,
            items: selectedItems.map((orderItemId) => ({
              orderItemId,
              ...(requestType === "exchange" ? preferences[orderItemId] : {}),
            })),
          }),
        }
      );
      const error = await readError(response);
      if (!response.ok) {
        throw new Error(error || "Unable to submit your request.");
      }
      setSuccessMessage("Your return or exchange request was submitted.");
      setSelectedItems([]);
      setShowReturnForm(false);
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to submit your request."
      );
    } finally {
      setIsSaving(false);
    }
  }

  function toggleItem(itemId: string) {
    setSelectedItems((current) =>
      current.includes(itemId)
        ? current.filter((id) => id !== itemId)
        : [...current, itemId]
    );
  }

  return (
    <div className="mt-8 space-y-5">
      {status === "placed" || status === "packed" ? (
        <section className="border border-[#B08D57]/45 bg-[#F1EADF] p-5">
          <h2 className="font-serif text-xl text-[#222222]">Cancel order</h2>
          {!showCancelForm ? (
            <button
              type="button"
              onClick={() => {
                setErrorMessage("");
                setShowCancelForm(true);
              }}
              className="mt-3 min-h-11 rounded-[2px] border border-[#6B1E2E] px-5 text-xs font-medium uppercase tracking-[0.14em] text-[#6B1E2E]"
            >
              Cancel order
            </button>
          ) : (
            <form onSubmit={submitCancellation} className="mt-4 space-y-4">
              <label className="block">
                <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#5C5752]">
                  Reason for cancellation
                </span>
                <textarea
                  required
                  minLength={3}
                  maxLength={500}
                  rows={3}
                  value={cancelReason}
                  onChange={(event) => setCancelReason(event.target.value)}
                  className={`${fieldClass} resize-y`}
                />
              </label>
              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="min-h-11 rounded-[2px] bg-[#6B1E2E] px-5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF7F2] disabled:opacity-60"
                >
                  {isSaving ? "Cancelling..." : "Confirm cancellation"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCancelForm(false)}
                  className="min-h-11 rounded-[2px] border border-[#6B1E2E] px-5 text-xs font-medium uppercase tracking-[0.14em] text-[#6B1E2E]"
                >
                  Keep order
                </button>
              </div>
            </form>
          )}
        </section>
      ) : status === "shipped" || status === "delivered" ? (
        <p className="border border-[#B08D57]/45 bg-[#F1EADF] px-5 py-4 text-sm text-[#5C5752]">
          Cancellation is no longer available. You can return this order after
          delivery.
        </p>
      ) : null}

      {status === "delivered" && (
        <section className="border border-[#B08D57]/45 bg-[#F1EADF] p-5">
          <h2 className="font-serif text-xl text-[#222222]">
            Return or exchange
          </h2>
          {canReturn ? (
            showReturnForm ? (
              <form onSubmit={submitReturnRequest} className="mt-4 space-y-5">
                <fieldset className="space-y-2">
                  <legend className="text-xs font-medium uppercase tracking-[0.12em] text-[#5C5752]">
                    Request type
                  </legend>
                  {(["return", "exchange"] as const).map((type) => (
                    <label
                      key={type}
                      className="flex min-h-11 items-center gap-3 text-sm text-[#5C5752]"
                    >
                      <input
                        type="radio"
                        name="returnType"
                        value={type}
                        checked={requestType === type}
                        onChange={() => setRequestType(type)}
                        className="accent-[#6B1E2E]"
                      />
                      {type === "return" ? "Return" : "Exchange"}
                    </label>
                  ))}
                </fieldset>

                <fieldset className="space-y-3">
                  <legend className="text-xs font-medium uppercase tracking-[0.12em] text-[#5C5752]">
                    Choose items
                  </legend>
                  {items.map((item) => {
                    const alreadyRequested = requestedItemIds.includes(item.id);
                    const selected = selectedItems.includes(item.id);
                    const preference = preferences[item.id] ?? {
                      newSize: "",
                      newColor: "",
                    };
                    return (
                      <div
                        key={item.id}
                        className="border border-[#B08D57]/35 bg-[#FAF7F2] p-3"
                      >
                        <label className="flex min-h-11 items-start gap-3 text-sm text-[#222222]">
                          <input
                            type="checkbox"
                            checked={selected}
                            disabled={alreadyRequested}
                            onChange={() => toggleItem(item.id)}
                            className="mt-1 accent-[#6B1E2E]"
                          />
                          <span>
                            {item.name} · {item.size} · {item.color} · Qty{" "}
                            {item.quantity}
                            {alreadyRequested && (
                              <span className="block text-xs text-[#6E6860]">
                                A request has already been submitted for this
                                item.
                              </span>
                            )}
                          </span>
                        </label>
                        {requestType === "exchange" && selected && (
                          <div className="mt-3 grid gap-3 sm:grid-cols-2">
                            <label>
                              <span className="text-xs text-[#5C5752]">
                                New size
                              </span>
                              <input
                                value={preference.newSize}
                                maxLength={30}
                                onChange={(event) =>
                                  setPreferences((current) => ({
                                    ...current,
                                    [item.id]: {
                                      ...preference,
                                      newSize: event.target.value,
                                    },
                                  }))
                                }
                                className={fieldClass}
                              />
                            </label>
                            <label>
                              <span className="text-xs text-[#5C5752]">
                                New color
                              </span>
                              <input
                                value={preference.newColor}
                                maxLength={80}
                                onChange={(event) =>
                                  setPreferences((current) => ({
                                    ...current,
                                    [item.id]: {
                                      ...preference,
                                      newColor: event.target.value,
                                    },
                                  }))
                                }
                                className={fieldClass}
                              />
                            </label>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </fieldset>

                <label className="block">
                  <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#5C5752]">
                    Reason
                  </span>
                  <textarea
                    required
                    maxLength={250}
                    rows={2}
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    className={`${fieldClass} resize-y`}
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#5C5752]">
                    Details
                  </span>
                  <textarea
                    maxLength={1000}
                    rows={3}
                    value={details}
                    onChange={(event) => setDetails(event.target.value)}
                    className={`${fieldClass} resize-y`}
                  />
                </label>
                {requestType === "return" && paymentMethod === "cod" && (
                  <label className="block">
                    <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#5C5752]">
                      UPI ID for refund
                    </span>
                    <input
                      required
                      value={upiId}
                      onChange={(event) => setUpiId(event.target.value)}
                      className={fieldClass}
                    />
                  </label>
                )}

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="min-h-11 rounded-[2px] bg-[#6B1E2E] px-5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF7F2] disabled:opacity-60"
                  >
                    {isSaving ? "Submitting..." : "Submit request"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowReturnForm(false)}
                    className="min-h-11 rounded-[2px] border border-[#6B1E2E] px-5 text-xs font-medium uppercase tracking-[0.14em] text-[#6B1E2E]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setErrorMessage("");
                  setShowReturnForm(true);
                }}
                className="mt-3 min-h-11 rounded-[2px] bg-[#6B1E2E] px-5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF7F2]"
              >
                Return or exchange
              </button>
            )
          ) : (
            <p className="mt-2 text-sm text-[#5C5752]">
              Return window closed
            </p>
          )}
        </section>
      )}

      {successMessage && (
        <p role="status" className="text-sm text-green-800">
          {successMessage}
        </p>
      )}
      {errorMessage && (
        <p role="alert" className="text-sm text-red-700">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
