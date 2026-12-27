"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import EditorialImage from "@/components/EditorialImage";
import { useCart } from "@/components/CartContext";
import {
  createOrderId,
  CustomerDetails,
  getOrders,
  Order,
  PaymentMethod,
  saveOrders,
} from "@/data/orders";

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

type FieldErrors = Partial<Record<keyof CustomerDetails, string>>;

const initialDetails: CustomerDetails = {
  fullName: "",
  email: "",
  phone: "",
  addressLine: "",
  city: "",
  state: "",
  pinCode: "",
};

function validateDetails(details: CustomerDetails): FieldErrors {
  const errors: FieldErrors = {};
  if (!details.fullName.trim()) errors.fullName = "Enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (!/^\d{10}$/.test(details.phone)) {
    errors.phone = "Enter a 10-digit phone number.";
  }
  if (!details.addressLine.trim()) {
    errors.addressLine = "Enter your address.";
  }
  if (!details.city.trim()) errors.city = "Enter your city.";
  if (!details.state.trim()) errors.state = "Enter your state.";
  if (!/^\d{6}$/.test(details.pinCode)) {
    errors.pinCode = "Enter a 6-digit PIN code.";
  }
  return errors;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, isLoaded, clearCart } = useCart();
  const orderPlaced = useRef(false);
  const [details, setDetails] = useState(initialDetails);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("Cash on delivery");
  const [submitted, setSubmitted] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [redirecting, setRedirecting] = useState(false);

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
  const shipping = subtotal > 1999 ? 0 : 99;
  const total = subtotal + shipping;

  useEffect(() => {
    if (!isLoaded || items.length > 0 || orderPlaced.current) return;

    setRedirecting(true);
    const timeout = window.setTimeout(() => router.replace("/cart"), 1600);
    return () => window.clearTimeout(timeout);
  }, [isLoaded, items.length, router]);

  function updateField(field: keyof CustomerDetails, value: string) {
    const nextDetails = { ...details, [field]: value };
    setDetails(nextDetails);
    if (submitted) setErrors(validateDetails(nextDetails));
  }

  function validateField(field: keyof CustomerDetails) {
    const message = validateDetails(details)[field];
    setErrors((current) => {
      const next = { ...current };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateDetails(details);
    setErrors(nextErrors);
    setSubmitted(true);
    setStorageError("");
    if (Object.keys(nextErrors).length > 0) return;

    try {
      const orders = getOrders();
      const date = new Date();
      const order: Order = {
        id: createOrderId(orders, date),
        date: date.toISOString(),
        items: items.map((item) => ({ ...item })),
        customer: { ...details },
        paymentMethod,
        subtotal,
        shipping,
        total,
        status: "Placed",
      };
      saveOrders([order, ...orders]);
      orderPlaced.current = true;
      clearCart();
      router.push(`/order-confirmation/${order.id}`);
    } catch (error) {
      console.error("Unable to place the order.", error);
      setStorageError(
        "We couldn't complete your order. Please try again."
      );
    }
  }

  const fieldClass =
    "mt-2 w-full rounded-[2px] border border-[#D6CFC3] bg-[#FAF7F2] px-3.5 py-3 text-sm text-[#222222] outline-none transition-colors placeholder:text-[#8A837A] focus:border-[#6B1E2E]";

  function renderField(
    field: keyof CustomerDetails,
    label: string,
    options: { type?: string; inputMode?: "text" | "numeric" | "email" | "tel" } = {}
  ) {
    const error = errors[field];
    return (
      <div>
        <label
          htmlFor={field}
          className="text-xs font-medium uppercase tracking-[0.12em] text-[#5C5752]"
        >
          {label}
        </label>
        <input
          id={field}
          name={field}
          type={options.type ?? "text"}
          inputMode={options.inputMode}
          autoComplete={
            field === "fullName"
              ? "name"
              : field === "email"
                ? "email"
                : field === "phone"
                  ? "tel"
                  : field === "addressLine"
                    ? "street-address"
                    : field === "city"
                      ? "address-level2"
                      : field === "state"
                        ? "address-level1"
                        : "postal-code"
          }
          value={details[field]}
          onChange={(event) => updateField(field, event.target.value)}
          onBlur={() => validateField(field)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${field}-error` : undefined}
          className={`${fieldClass} ${error ? "border-red-600" : ""}`}
        />
        {error && (
          <p id={`${field}-error`} className="mt-1.5 text-xs text-red-700">
            {error}
          </p>
        )}
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-[#5C5752] sm:px-6 lg:px-10">
        Loading your checkout...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 lg:px-10">
        <h1 className="font-serif text-3xl font-normal text-[#222222]">
          Your cart is empty
        </h1>
        <p className="mt-3 text-sm text-[#5C5752]">
          Taking you back to your cart.
        </p>
        {!redirecting && (
          <Link href="/cart" className="mt-5 inline-block text-sm text-[#6B1E2E]">
            Return to cart
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#6E6860]"
      >
        <Link href="/" className="transition-colors hover:text-[#6B1E2E]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        <Link href="/cart" className="transition-colors hover:text-[#6B1E2E]">
          Cart
        </Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        <span className="text-[#222222]">Checkout</span>
      </nav>

      <h1 className="mt-5 font-serif text-3xl font-normal tracking-tight text-[#222222] sm:text-4xl">
        Checkout
      </h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-16">
        <form onSubmit={handleSubmit} noValidate className="space-y-8">
          <section>
            <h2 className="font-serif text-2xl font-normal text-[#222222]">
              Delivery details
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {renderField("fullName", "Full name", { type: "text" })}
              {renderField("email", "Email", {
                type: "email",
                inputMode: "email",
              })}
              {renderField("phone", "Phone", {
                inputMode: "numeric",
              })}
              {renderField("addressLine", "Address line")}
              {renderField("city", "City")}
              {renderField("state", "State")}
              {renderField("pinCode", "PIN code", {
                inputMode: "numeric",
              })}
            </div>
          </section>

          <fieldset>
            <legend className="font-serif text-2xl font-normal text-[#222222]">
              Payment method
            </legend>
            <div className="mt-4 space-y-3">
              <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-[#5C5752]">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Cash on delivery"
                  checked={paymentMethod === "Cash on delivery"}
                  onChange={() => setPaymentMethod("Cash on delivery")}
                  className="accent-[#6B1E2E]"
                />
                Cash on delivery
              </label>
              <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-[#5C5752]">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="Card or UPI (demo)"
                  checked={paymentMethod === "Card or UPI (demo)"}
                  onChange={() => setPaymentMethod("Card or UPI (demo)")}
                  className="accent-[#6B1E2E]"
                />
                Card or UPI (demo)
              </label>
              {paymentMethod === "Card or UPI (demo)" && (
                <p className="pl-6 text-xs text-[#6E6860]">
                  Demo payment, no money is charged
                </p>
              )}
            </div>
          </fieldset>

          {storageError && (
            <p role="alert" className="text-sm text-red-700">
              {storageError}
            </p>
          )}
          <button
            type="submit"
            className="min-h-12 w-full rounded-[2px] bg-[#6B1E2E] px-5 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] transition-colors hover:bg-[#541623] sm:w-auto sm:min-w-56 lg:min-h-0"
          >
            Place order
          </button>
        </form>

        <aside className="h-fit rounded-[2px] border border-[#B08D57]/45 bg-[#F1EADF] p-6 sm:p-7">
          <h2 className="font-serif text-2xl font-normal text-[#222222]">
            Order summary
          </h2>
          <div className="mt-5 space-y-5">
            {items.map((item) => (
              <article
                key={`${item.id}-${item.size}-${item.color}`}
                className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-3"
              >
                <div className="aspect-[3/4] overflow-hidden rounded-[2px] bg-[#E5E4E0]">
                  <EditorialImage
                    src={item.image}
                    alt={`${item.name} in ${item.color}`}
                    label={item.name}
                    sizes="72px"
                  />
                </div>
                <div className="min-w-0 text-xs text-[#5C5752]">
                  <h3 className="font-serif text-base text-[#222222]">
                    {item.name}
                  </h3>
                  <p className="mt-1">Size: {item.size}</p>
                  <p className="mt-0.5">Color: {item.color}</p>
                  <p className="mt-0.5">Quantity: {item.quantity}</p>
                  <p className="mt-2 font-medium text-[#222222]">
                    {priceFormatter.format(item.price * item.quantity)}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-6 space-y-3 border-t border-[#B08D57]/45 pt-5 text-sm">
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
          </div>
          <div className="mt-5 flex justify-between gap-4 border-t border-[#B08D57]/45 pt-5 text-sm font-medium text-[#222222]">
            <span>Total</span>
            <span>{priceFormatter.format(total)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
