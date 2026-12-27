import Link from "next/link";
import { ChevronRight } from "lucide-react";
import LogoutButton from "@/components/LogoutButton";
import ProfileForm, { type ProfileFormValues } from "@/components/ProfileForm";
import { getOwnProfile, requireUser } from "@/lib/supabase/auth";

const accountLinks = [
  { label: "Orders", href: "/orders" },
  { label: "Wishlist", href: "/wishlist" },
  { label: "Cart", href: "/cart" },
];

export default async function AccountPage() {
  const { supabase, user } = await requireUser("/account");
  const profile = await getOwnProfile(user, supabase);
  const fullName = profile?.full_name || user.user_metadata?.full_name || "";
  const [fallbackFirstName = "", ...fallbackLastName] = fullName
    .trim()
    .split(/\s+/);

  const initialValues: ProfileFormValues = {
    firstName:
      profile?.first_name ||
      user.user_metadata?.first_name ||
      fallbackFirstName,
    lastName:
      profile?.last_name ||
      user.user_metadata?.last_name ||
      fallbackLastName.join(" "),
    email: profile?.email ?? user.email ?? "",
    phone: profile?.phone ?? user.user_metadata?.phone ?? "",
    altMobile: profile?.alt_mobile ?? user.user_metadata?.alt_mobile ?? "",
    address: profile?.address ?? user.user_metadata?.address ?? "",
    city: profile?.city ?? user.user_metadata?.city ?? "",
    postalCode: profile?.postal_code ?? user.user_metadata?.postal_code ?? "",
    country: profile?.country || user.user_metadata?.country || "India",
    state: profile?.state ?? user.user_metadata?.state ?? "",
  };
  const name =
    [initialValues.firstName, initialValues.lastName]
      .filter(Boolean)
      .join(" ") || "Bloom customer";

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
        <span className="text-[#222222]">My account</span>
      </nav>

      <div className="mt-7 flex flex-wrap items-start justify-between gap-5">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#6B1E2E]">
            Your Bloom account
          </p>
          <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[#222222] sm:text-4xl">
            Hello, {name}
          </h1>
        </div>
        <LogoutButton />
      </div>

      <section className="mt-8 max-w-4xl border border-[#B08D57]/45 bg-[#F1EADF] p-6 sm:p-8">
        <h2 className="font-serif text-2xl text-[#222222]">Account details</h2>
        <div className="mt-5">
          <ProfileForm userId={user.id} initialValues={initialValues} />
        </div>
      </section>

      <nav aria-label="Account links" className="mt-7 flex flex-wrap gap-3">
        {accountLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="inline-flex min-h-11 items-center border border-[#B08D57]/60 px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#6B1E2E] transition-colors hover:bg-[#F1EADF] lg:min-h-0"
          >
            {link.label}
          </Link>
        ))}
        {profile?.role === "admin" && (
          <Link
            href="/admin"
            className="inline-flex min-h-11 items-center rounded-[2px] bg-[#6B1E2E] px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] transition-colors hover:bg-[#541623] lg:min-h-0"
          >
            Go to admin panel
          </Link>
        )}
      </nav>
    </div>
  );
}
