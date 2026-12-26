import type { CartItem } from "@/components/CartContext";

export type PaymentMethod = "Cash on delivery" | "Card or UPI (demo)";

export interface CustomerDetails {
  fullName: string;
  email: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pinCode: string;
}

export interface Order {
  id: string;
  date: string;
  items: CartItem[];
  customer: CustomerDetails;
  paymentMethod: PaymentMethod;
  subtotal: number;
  shipping: number;
  total: number;
  status: "Placed";
}

const ORDERS_STORAGE_KEY = "orders";

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;

  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.slug === "string" &&
    typeof item.name === "string" &&
    typeof item.price === "number" &&
    Number.isFinite(item.price) &&
    (typeof item.image === "string" || item.image === null) &&
    typeof item.size === "string" &&
    typeof item.color === "string" &&
    typeof item.quantity === "number" &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0
  );
}

function isOrder(value: unknown): value is Order {
  if (!value || typeof value !== "object") return false;

  const order = value as Record<string, unknown>;
  if (!order.customer || typeof order.customer !== "object") return false;
  const customer = order.customer as Record<string, unknown>;

  return (
    typeof order.id === "string" &&
    typeof order.date === "string" &&
    Array.isArray(order.items) &&
    order.items.length > 0 &&
    order.items.every(isCartItem) &&
    typeof customer.fullName === "string" &&
    typeof customer.email === "string" &&
    typeof customer.phone === "string" &&
    typeof customer.addressLine === "string" &&
    typeof customer.city === "string" &&
    typeof customer.state === "string" &&
    typeof customer.pinCode === "string" &&
    (order.paymentMethod === "Cash on delivery" ||
      order.paymentMethod === "Card or UPI (demo)") &&
    typeof order.subtotal === "number" &&
    Number.isFinite(order.subtotal) &&
    typeof order.shipping === "number" &&
    Number.isFinite(order.shipping) &&
    typeof order.total === "number" &&
    Number.isFinite(order.total) &&
    order.status === "Placed"
  );
}

export function getOrders(): Order[] {
  const stored = window.localStorage.getItem(ORDERS_STORAGE_KEY);
  if (!stored) return [];

  const parsed: unknown = JSON.parse(stored);
  if (!Array.isArray(parsed) || !parsed.every(isOrder)) {
    throw new Error("Saved orders contain invalid data.");
  }
  return parsed;
}

export function saveOrders(orders: Order[]) {
  window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
}

export function createOrderId(orders: Order[], date = new Date()) {
  const year = date.getFullYear();
  const prefix = `BLM-${year}`;
  const nextNumber =
    orders.reduce((highest, order) => {
      if (!order.id.startsWith(prefix)) return highest;
      const suffix = Number(order.id.slice(prefix.length));
      return Number.isInteger(suffix) ? Math.max(highest, suffix) : highest;
    }, 0) + 1;

  return `${prefix}${String(nextNumber).padStart(4, "0")}`;
}
