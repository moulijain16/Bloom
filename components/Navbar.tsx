"use client";

import { FormEvent, useState } from "react";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { useCart } from "@/components/CartContext";
import { useWishlist } from "@/components/WishlistContext";
import { createClient } from "@/lib/supabase/client";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

// Top navigation bar with brand mark, primary links, search bar, utility icons, and mobile menu.
export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [accountRole, setAccountRole] = useState<"customer" | "admin" | null>(
    null
  );
  const { itemCount, isLoaded: cartLoaded } = useCart();
  const { productIds, isLoaded: wishlistLoaded } = useWishlist();

  useEffect(() => {
    const supabase = createClient();
    let isMounted = true;

    async function loadAccountRole(userId: string | null) {
      if (!userId) {
        if (isMounted) setAccountRole(null);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", userId)
        .maybeSingle();

      if (error) {
        console.error("Unable to load the signed-in user's role.", error);
      }
      if (isMounted) {
        setAccountRole(data?.role === "admin" ? "admin" : "customer");
      }
    }

    supabase.auth
      .getUser()
      .then(({ data, error }) => {
        if (error && error.name !== "AuthSessionMissingError") {
          console.error("Unable to check the current user.", error);
        }
        return loadAccountRole(data.user?.id ?? null);
      })
      .catch((error: unknown) => {
        console.error("Unable to check the current user.", error);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      void loadAccountRole(session?.user.id ?? null);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const accountHref = accountRole === null
    ? `/login?next=${encodeURIComponent(pathname || "/")}`
    : "/account";

  function handleSearchSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileOpen(false);
    router.push(
      trimmed ? `/shop?search=${encodeURIComponent(trimmed)}` : "/shop"
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#6B1E2E]/45 bg-[#F2EADF]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-20 lg:px-10">
        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 items-center justify-center text-[#6B1E2E] transition-colors hover:text-[#6B1E2E] lg:hidden"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <X className="h-5 w-5" strokeWidth={1.5} />
          ) : (
            <Menu className="h-5 w-5" strokeWidth={1.5} />
          )}
        </button>

        {/* Brand logo */}
        <Link
          href="/"
          className="font-serif text-2xl font-normal tracking-tight text-[#6B1E2E] transition-colors hover:text-[#6B1E2E] sm:text-[28px]"
        >
          Bloom
        </Link>

        {/* Desktop navigation links */}
        <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : link.href === "/shop" && pathname.startsWith("/shop");

            return (
              <Link
                key={link.label}
                href={link.href}
                className={`border-b pb-0.5 text-xs uppercase tracking-[0.16em] text-[#6B1E2E] transition-colors hover:text-[#6B1E2E] ${
                  isActive ? "border-[#6B1E2E]" : "border-transparent"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          {accountRole === "admin" && (
            <Link
              href="/admin"
              className="border-b border-transparent pb-0.5 text-xs uppercase tracking-[0.16em] text-[#6B1E2E] transition-colors hover:text-[#6B1E2E]"
            >
              Admin
            </Link>
          )}
        </nav>

        {/* Search bar and utility icons */}
        <div className="flex items-center gap-3 sm:gap-5">
          <form
            onSubmit={handleSearchSubmit}
            className="hidden min-h-11 items-center border-b border-[#6B1E2E]/45 pb-1 transition-colors focus-within:border-[#6B1E2E] md:flex lg:min-h-0"
            role="search"
          >
            <Search
              className="mr-2 h-4 w-4 text-[#6B1E2E]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pieces"
              aria-label="Search pieces"
              className="min-h-11 w-36 bg-transparent text-xs text-[#6B1E2E] placeholder-[#6B1E2E] focus:outline-none lg:min-h-0 lg:w-44"
            />
          </form>

          <Link
            href="/wishlist"
            aria-label={`Wishlist${wishlistLoaded ? `, ${productIds.length} items` : ""}`}
            className="relative inline-flex h-11 w-11 items-center justify-center text-[#6B1E2E] transition-colors hover:text-[#6B1E2E] lg:h-8 lg:w-8"
          >
            <Heart className="h-5 w-5" strokeWidth={1.5} />
            {wishlistLoaded && productIds.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#6B1E2E] px-1 text-[9px] font-medium leading-none text-[#F2EADF]">
                {productIds.length > 99 ? "99+" : productIds.length}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            aria-label={`Shopping bag${cartLoaded ? `, ${itemCount} items` : ""}`}
            className="relative inline-flex h-11 w-11 items-center justify-center text-[#6B1E2E] transition-colors hover:text-[#6B1E2E] lg:h-8 lg:w-8"
          >
            <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
            {cartLoaded && itemCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#6B1E2E] px-1 text-[9px] font-medium leading-none text-[#F2EADF]">
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            )}
          </Link>
          <Link
            href={accountHref}
            aria-label={accountRole === null ? "Log in" : "My account"}
            className="inline-flex h-11 w-11 items-center justify-center text-[#6B1E2E] transition-colors hover:text-[#6B1E2E] lg:h-8 lg:w-8"
          >
            <UserRound className="h-5 w-5" strokeWidth={1.5} />
          </Link>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-[#6B1E2E]/45 bg-[#F2EADF] px-4 py-6 sm:px-6 lg:hidden">
          <form
            onSubmit={handleSearchSubmit}
            className="mb-6 flex items-center border-b border-[#6B1E2E]/45 pb-2 focus-within:border-[#6B1E2E]"
            role="search"
          >
            <Search
              className="mr-2.5 h-4 w-4 text-[#6B1E2E]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search kurtis, dresses, sarees"
              aria-label="Search pieces"
              className="min-h-11 w-full bg-transparent text-sm text-[#6B1E2E] placeholder-[#6B1E2E] focus:outline-none"
            />
          </form>

          <nav className="flex flex-col gap-4" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : link.href === "/shop" && pathname.startsWith("/shop");

              return (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`min-h-11 border-b pb-3 text-sm uppercase tracking-[0.16em] text-[#6B1E2E] transition-colors hover:text-[#6B1E2E] ${
                    isActive ? "border-[#6B1E2E]" : "border-[#6B1E2E]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href={accountHref}
              onClick={() => setMobileOpen(false)}
              className="min-h-11 border-b border-[#6B1E2E] pb-3 text-sm uppercase tracking-[0.16em] text-[#6B1E2E] transition-colors hover:text-[#6B1E2E]"
            >
              {accountRole === null ? "Login" : "Account"}
            </Link>
            {accountRole === "admin" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="min-h-11 border-b border-[#6B1E2E] pb-3 text-sm uppercase tracking-[0.16em] text-[#6B1E2E] transition-colors hover:text-[#6B1E2E]"
              >
                Admin
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
