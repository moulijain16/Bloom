"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const LINKS = [
  { label: "Dashboard", href: "/admin" },
  { label: "Products", href: "/admin/products" },
  { label: "Orders", href: "/admin/orders" },
  { label: "Returns", href: "/admin/returns" },
  { label: "View shop", href: "/shop" },
];

export default function AdminNavigation() {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    setErrorMessage("");
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Unable to log out.", error);
      setErrorMessage("Unable to log out. Please try again.");
      setLoggingOut(false);
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <>
      <nav
        aria-label="Admin navigation"
        className="hidden space-y-1 lg:block"
      >
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="flex min-h-11 items-center px-3 text-sm text-[#222222] transition-colors hover:bg-[#F1EADF] hover:text-[#6B1E2E]"
          >
            {link.label}
          </Link>
        ))}
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex min-h-11 w-full items-center px-3 text-left text-sm text-[#222222] transition-colors hover:bg-[#F1EADF] hover:text-[#6B1E2E] disabled:opacity-50"
        >
          {loggingOut ? "Logging out…" : "Log out"}
        </button>
      </nav>

      <nav
        aria-label="Admin navigation"
        className="flex gap-2 overflow-x-auto lg:hidden"
      >
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="flex min-h-11 shrink-0 items-center border border-[#B08D57]/45 px-3 text-xs text-[#222222] transition-colors hover:bg-[#F1EADF] hover:text-[#6B1E2E]"
          >
            {link.label}
          </Link>
        ))}
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="min-h-11 shrink-0 border border-[#B08D57]/45 px-3 text-xs text-[#222222] transition-colors hover:bg-[#F1EADF] hover:text-[#6B1E2E] disabled:opacity-50"
        >
          {loggingOut ? "Logging out…" : "Log out"}
        </button>
      </nav>
      {errorMessage && (
        <p role="alert" className="mt-2 text-xs text-red-700">
          {errorMessage}
        </p>
      )}
    </>
  );
}
