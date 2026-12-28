import "server-only";

import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export type ProfileRole = "customer" | "admin";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: ProfileRole;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  alt_mobile: string | null;
  address: string | null;
  city: string | null;
  postal_code: string | null;
  country: string | null;
  state: string | null;
}

export async function requireUser(returnTo: string) {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error && error.name !== "AuthSessionMissingError") {
    throw new Error(`Unable to verify the signed-in user: ${error.message}`);
  }
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  }

  return { supabase, user };
}

export async function getOwnProfile(
  user: User,
  supabase: Awaited<ReturnType<typeof createClient>>
) {
  const { data, error } = await supabase
    .from("profiles")
    .select(
      "id, full_name, email, role, first_name, last_name, phone, alt_mobile, address, city, postal_code, country, state"
    )
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(`Unable to load the profile: ${error.message}`);
  }
  if (!data) return null;

  return {
    id: data.id,
    full_name: data.full_name,
    email: data.email,
    role: data.role === "admin" ? "admin" : "customer",
    first_name: data.first_name,
    last_name: data.last_name,
    phone: data.phone,
    alt_mobile: data.alt_mobile,
    address: data.address,
    city: data.city,
    postal_code: data.postal_code,
    country: data.country,
    state: data.state,
  } satisfies Profile;
}

export async function requireAdmin() {
  const { supabase, user } = await requireUser("/admin");
  const profile = await getOwnProfile(user, supabase);

  if (profile?.role !== "admin") {
    redirect("/");
  }

  return { supabase, user, profile };
}
