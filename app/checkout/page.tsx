import CheckoutFlow from "@/components/CheckoutFlow";
import type { BuyNowSelection, CheckoutProfile } from "@/data/checkout";
import { getOwnProfile, requireUser } from "@/lib/supabase/auth";

interface CheckoutSearchParams {
  buyNow?: string | string[];
  size?: string | string[];
  color?: string | string[];
}

function getBuyNowSelection(
  params: CheckoutSearchParams
): BuyNowSelection | undefined {
  const { buyNow, size, color } = params;
  if (
    typeof buyNow !== "string" ||
    typeof size !== "string" ||
    typeof color !== "string" ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(buyNow) ||
    size.length === 0 ||
    size.length > 30 ||
    color.length === 0 ||
    color.length > 80
  ) {
    return undefined;
  }

  return { slug: buyNow, size, color };
}

function checkoutReturnPath(selection?: BuyNowSelection): string {
  if (!selection) return "/checkout";
  const params = new URLSearchParams({
    buyNow: selection.slug,
    size: selection.size,
    color: selection.color,
  });
  return `/checkout?${params.toString()}`;
}

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<CheckoutSearchParams>;
}) {
  const selection = getBuyNowSelection(await searchParams);
  const { supabase, user } = await requireUser(checkoutReturnPath(selection));
  const profile = await getOwnProfile(user, supabase);

  let checkoutProfile: CheckoutProfile | null = null;
  if (profile) {
    const fullName =
      profile.full_name.trim() ||
      [profile.first_name, profile.last_name].filter(Boolean).join(" ").trim();
    checkoutProfile = {
      fullName,
      email: profile.email || user.email || "",
      phone: profile.phone ?? "",
      address: profile.address ?? "",
      city: profile.city ?? "",
      state: profile.state ?? "",
      postalCode: profile.postal_code ?? "",
      country: profile.country || "India",
    };
  }

  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 6);
  const estimatedDelivery = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(deliveryDate);

  return (
    <CheckoutFlow
      profile={checkoutProfile}
      estimatedDelivery={estimatedDelivery}
      buyNow={selection}
    />
  );
}
