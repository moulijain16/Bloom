"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const CART_STORAGE_KEY = "bloom-cart";

export interface CartItem {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string | null;
  size: string;
  color: string;
  colorHex?: string;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  isLoaded: boolean;
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string, size: string, color: string) => void;
  updateQuantity: (
    id: string,
    size: string,
    color: string,
    quantity: number
  ) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") {
    return false;
  }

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
    (item.colorHex === undefined || typeof item.colorHex === "string") &&
    typeof item.quantity === "number" &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0
  );
}

function readCart(): CartItem[] {
  try {
    const stored = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!stored) {
      return [];
    }

    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed.filter(isCartItem) : [];
  } catch (error) {
    console.error("Unable to load the saved cart.", error);
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setItems(readCart());
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) {
      return;
    }

    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error("Unable to save the cart.", error);
    }
  }, [isLoaded, items]);

  const addToCart = useCallback((item: CartItem) => {
    setItems((current) => {
      const existing = current.find(
        (entry) =>
          entry.id === item.id &&
          entry.size === item.size &&
          entry.color === item.color
      );

      if (!existing) {
        return [...current, item];
      }

      return current.map((entry) =>
        entry === existing
          ? { ...item, quantity: entry.quantity + item.quantity }
          : entry
      );
    });
  }, []);

  const removeFromCart = useCallback(
    (id: string, size: string, color: string) => {
      setItems((current) =>
        current.filter(
          (item) =>
            item.id !== id || item.size !== size || item.color !== color
        )
      );
    },
    []
  );

  const updateQuantity = useCallback(
    (id: string, size: string, color: string, quantity: number) => {
      const nextQuantity = Math.floor(quantity);
      if (!Number.isFinite(nextQuantity) || nextQuantity <= 0) {
        removeFromCart(id, size, color);
        return;
      }

      setItems((current) =>
        current.map((item) =>
          item.id === id && item.size === size && item.color === color
            ? { ...item, quantity: nextQuantity }
            : item
        )
      );
    },
    [removeFromCart]
  );

  const clearCart = useCallback(() => setItems([]), []);
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  const value = useMemo(
    () => ({
      items,
      itemCount,
      isLoaded,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
    }),
    [
      items,
      itemCount,
      isLoaded,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return context;
}
