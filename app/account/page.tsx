import Link from "next/link";
import CustomerAccountLayout from "@/components/CustomerAccountLayout";
import PasswordChangeForm from "@/components/PasswordChangeForm";
import ProfileForm, { type ProfileFormValues } from "@/components/ProfileForm";
import { getOwnProfile, requireUser } from "@/lib/supabase/auth";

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

  return (
    <CustomerAccountLayout active="profile">
      <section className="border border-[#B08D57]/45 bg-[#F1EADF] p-5 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#6B1E2E]">
              Your Bloom account
            </p>
            <h1 className="mt-2 font-serif text-3xl font-normal tracking-tight text-[#222222] sm:text-4xl">
              My Profile
            </h1>
          </div>
          {profile?.role === "admin" && (
            <Link
              href="/admin"
              className="inline-flex min-h-11 items-center rounded-[2px] bg-[#6B1E2E] px-5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF7F2] transition-colors hover:bg-[#541623]"
            >
              Go to admin panel
            </Link>
          )}
        </div>
        <div className="mt-6">
          <ProfileForm userId={user.id} initialValues={initialValues} />
          <PasswordChangeForm email={initialValues.email} />
        </div>
      </section>
    </CustomerAccountLayout>
  );
}
