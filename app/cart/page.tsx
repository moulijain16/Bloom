"use client";

import Link from "next/link";
import { ChevronRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import EditorialImage from "@/components/EditorialImage";
import { useCart } from "@/components/CartContext";
import { resolveColorHex } from "@/data/colorHex";

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function CartPage() {
  const { items, isLoaded, removeFromCart, updateQuantity } = useCart();
  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
  const shipping = subtotal > 1999 ? 0 : 99;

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
        <span className="text-[#222222]">Cart</span>
      </nav>

      <h1 className="mt-5 font-serif text-3xl font-normal tracking-tight text-[#222222] sm:text-4xl">
        Your Cart
      </h1>

      {!isLoaded ? (
        <p className="mt-10 text-sm text-[#5C5752]">Loading your cart...</p>
      ) : items.length === 0 ? (
        <div className="mt-10 border-t border-[#B08D57]/45 py-16 text-center">
          <ShoppingBag
            className="mx-auto h-8 w-8 text-[#6B1E2E]"
            strokeWidth={1.25}
            aria-hidden="true"
          />
          <h2 className="mt-5 font-serif text-2xl font-normal text-[#222222]">
            Your cart is waiting
          </h2>
          <p className="mt-2 text-sm text-[#5C5752]">
            Find something lovely to make your own.
          </p>
          <Link
            href="/shop"
            className="mt-7 inline-flex min-h-11 items-center rounded-[2px] bg-[#6B1E2E] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] transition-colors hover:bg-[#541623] lg:min-h-0"
          >
            Explore the collection
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-16">
          <div className="space-y-6">
            {items.map((item) => (
              <article
                key={`${item.id}-${item.size}-${item.color}`}
                className="grid grid-cols-[6rem_minmax(0,1fr)] gap-4 border-b border-[#B08D57]/35 pb-6 sm:grid-cols-[8rem_minmax(0,1fr)_auto]"
              >
                <div className="aspect-[3/4] overflow-hidden rounded-[2px] bg-[#E5E4E0]">
                  <EditorialImage
                    src={item.image}
                    alt={`${item.name} in ${item.color}`}
                    label={item.name}
                    sizes="(max-width: 640px) 25vw, 128px"
                  />
                </div>

                <div className="min-w-0">
                  <h2 className="font-serif text-lg font-normal text-[#222222]">
                    <Link
                      href={`/product/${item.slug}`}
                      className="transition-colors hover:text-[#6B1E2E]"
                    >
                      {item.name}
                    </Link>
                  </h2>
                  <p className="mt-2 text-xs text-[#5C5752]">
                    Size: {item.size}
                  </p>
                  <p className="mt-1 text-xs text-[#5C5752]">
                    <span className="inline-flex items-center gap-1.5">
                      Color:
                      <span
                        aria-hidden="true"
                        className="h-3.5 w-3.5 rounded-full border border-[#C9C1B4]"
                        style={{
                          backgroundColor: resolveColorHex(
                            item.color,
                            item.colorHex
                          ),
                        }}
                      />
                      {item.color}
                    </span>
                  </p>
                  <p className="mt-2 text-sm font-medium text-[#222222]">
                    {priceFormatter.format(item.price)}
                  </p>

                  <div className="mt-4 flex items-center gap-3">
                    <div className="flex items-center rounded-[2px] border border-[#D6CFC3]">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.id,
                            item.size,
                            item.color,
                            item.quantity - 1
                          )
                        }
                        aria-label={`Decrease ${item.name} quantity`}
                        className="min-h-11 min-w-11 px-2.5 py-2 text-[#222222] transition-colors hover:text-[#6B1E2E] lg:min-h-0 lg:min-w-0"
                      >
                        <Minus className="h-3 w-3" strokeWidth={1.5} />
                      </button>
                      <span className="min-w-8 text-center text-xs text-[#222222]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(
                            item.id,
                            item.size,
                            item.color,
                            item.quantity + 1
                          )
                        }
                        aria-label={`Increase ${item.name} quantity`}
                        className="min-h-11 min-w-11 px-2.5 py-2 text-[#222222] transition-colors hover:text-[#6B1E2E] lg:min-h-0 lg:min-w-0"
                      >
                        <Plus className="h-3 w-3" strokeWidth={1.5} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        removeFromCart(item.id, item.size, item.color)
                      }
                      className="inline-flex min-h-11 items-center gap-1.5 text-xs text-[#6E6860] transition-colors hover:text-[#6B1E2E] lg:min-h-0"
                      aria-label={`Remove ${item.name} from cart`}
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      Remove
                    </button>
                  </div>
                </div>

                <p className="col-span-2 self-end text-right text-sm font-medium text-[#222222] sm:col-span-1 sm:self-start">
                  {priceFormatter.format(item.price * item.quantity)}
                </p>
              </article>
            ))}

            <Link
              href="/shop"
              className="inline-block text-xs uppercase tracking-[0.16em] text-[#6B1E2E] transition-colors hover:text-[#541623]"
            >
              Continue shopping
            </Link>
          </div>

          <aside className="h-fit rounded-[2px] border border-[#B08D57]/45 bg-[#F1EADF] p-6 sm:p-7">
            <h2 className="font-serif text-2xl font-normal text-[#222222]">
              Order summary
            </h2>
            <div className="mt-6 space-y-3 border-b border-[#B08D57]/45 pb-5 text-sm">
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
              {shipping > 0 && (
                <p className="text-xs text-[#6E6860]">
                  Free shipping on orders above Rs. 1,999.
                </p>
              )}
            </div>
            <div className="mt-5 flex justify-between gap-4 text-sm font-medium text-[#222222]">
              <span>Total</span>
              <span>{priceFormatter.format(subtotal + shipping)}</span>
            </div>
            <Link
              href="/checkout"
              className="mt-7 flex min-h-11 w-full items-center justify-center rounded-[2px] bg-[#6B1E2E] px-5 py-3.5 text-center text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] transition-colors hover:bg-[#541623] lg:min-h-0"
            >
              Proceed to checkout
            </Link>
            <Link
              href="/shop"
              className="mt-4 block text-center text-xs uppercase tracking-[0.14em] text-[#5C5752] transition-colors hover:text-[#6B1E2E]"
            >
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
