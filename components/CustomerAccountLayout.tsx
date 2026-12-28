import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";
import { getOwnProfile, requireUser } from "@/lib/supabase/auth";

const ACCOUNT_LINKS = [
  { key: "orders", label: "My Orders", href: "/orders" },
  { key: "profile", label: "My Profile", href: "/account" },
  { key: "addresses", label: "Addresses", href: "/account/addresses" },
  { key: "wishlist", label: "My Wishlist", href: "/wishlist" },
  { key: "returns", label: "Return Requests", href: "/returns" },
] as const;

type AccountSection = (typeof ACCOUNT_LINKS)[number]["key"];

export default async function CustomerAccountLayout({
  active,
  children,
}: {
  active: AccountSection;
  children: React.ReactNode;
}) {
  const returnTo = ACCOUNT_LINKS.find((link) => link.key === active)?.href ?? "/account";
  const { supabase, user } = await requireUser(returnTo);
  const profile = await getOwnProfile(user, supabase);
  const fullName =
    [profile?.first_name, profile?.last_name].filter(Boolean).join(" ").trim() ||
    profile?.full_name ||
    user.user_metadata?.full_name ||
    user.email ||
    "Bloom customer";
  const initials =
    fullName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part: string) => part[0]?.toUpperCase())
      .join("") || "B";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <div className="grid min-w-0 gap-7 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
        <aside className="h-fit min-w-0 border border-[#B08D57]/45 bg-[#F1EADF] p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <div
              aria-hidden="true"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#6B1E2E] font-serif text-lg text-[#FAF7F2]"
            >
              {initials}
            </div>
            <p className="min-w-0 break-words font-serif text-lg text-[#222222]">
              {fullName}
            </p>
          </div>

          <nav
            aria-label="My account"
            className="mt-4 flex gap-1 overflow-x-auto border-t border-[#B08D57]/35 pt-3 lg:flex-col lg:overflow-visible"
          >
            {ACCOUNT_LINKS.map((link) => {
              const isActive = link.key === active;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex min-h-11 shrink-0 items-center px-3 text-sm transition-colors lg:w-full ${
                    isActive
                      ? "bg-[#6B1E2E] text-[#FAF7F2]"
                      : "text-[#222222] hover:bg-[#FAF7F2] hover:text-[#6B1E2E]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <LogoutButton
              label="Logout"
              className="min-h-11 shrink-0 px-3 text-left text-sm text-[#222222] transition-colors hover:bg-[#FAF7F2] hover:text-[#6B1E2E] lg:w-full"
            />
          </nav>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
