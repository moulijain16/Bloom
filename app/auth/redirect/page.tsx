import { redirect } from "next/navigation";
import { getOwnProfile, requireUser } from "@/lib/supabase/auth";
import { sanitizeInternalPath } from "@/lib/authRedirect";

export default async function AuthRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const params = await searchParams;
  const next = Array.isArray(params.next) ? params.next[0] : params.next;
  const { supabase, user } = await requireUser("/auth/redirect");
  const profile = await getOwnProfile(user, supabase);

  if (profile?.role === "admin") {
    redirect("/admin");
  }

  const returnPath = sanitizeInternalPath(next);
  if (returnPath === "/auth/redirect" || returnPath.startsWith("/admin")) {
    redirect("/");
  }
  redirect(returnPath);
}
