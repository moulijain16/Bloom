import Link from "next/link";
import CustomerAccountLayout from "@/components/CustomerAccountLayout";
import { getOwnProfile, requireUser } from "@/lib/supabase/auth";

export default async function AccountAddressesPage() {
  const { supabase, user } = await requireUser("/account/addresses");
  const profile = await getOwnProfile(user, supabase);
  const fullName =
    [profile?.first_name, profile?.last_name].filter(Boolean).join(" ") ||
    profile?.full_name ||
    "Bloom customer";
  const hasAddress = Boolean(profile?.address?.trim());

  return (
    <CustomerAccountLayout active="addresses">
      <section>
        <h1 className="font-serif text-3xl font-normal tracking-tight text-[#222222] sm:text-4xl">
          Addresses
        </h1>
        <div className="mt-6 border border-[#B08D57]/45 bg-[#F1EADF] p-5 sm:p-7">
          {hasAddress ? (
            <address className="text-sm not-italic leading-relaxed text-[#5C5752]">
              <span className="font-medium text-[#222222]">{fullName}</span>
              <br />
              {profile?.phone}
              <br />
              {profile?.address}
              <br />
              {[profile?.city, profile?.state, profile?.postal_code]
                .filter(Boolean)
                .join(", ")}
              <br />
              {profile?.country}
            </address>
          ) : (
            <p className="text-sm text-[#5C5752]">
              No delivery address has been saved yet.
            </p>
          )}
          <Link
            href="/account"
            className="mt-5 inline-flex min-h-11 items-center rounded-[2px] border border-[#6B1E2E] px-5 text-xs font-medium uppercase tracking-[0.14em] text-[#6B1E2E] transition-colors hover:bg-[#6B1E2E]/5"
          >
            Edit
          </Link>
        </div>
      </section>
    </CustomerAccountLayout>
  );
}
