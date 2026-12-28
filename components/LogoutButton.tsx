"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LogoutButton({
  className,
  label = "Log out",
}: {
  className?: string;
  label?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function handleLogout() {
    setError("");
    const { error: logoutError } = await createClient().auth.signOut();
    if (logoutError) {
      console.error("Unable to log out.", logoutError);
      setError("We couldn't log you out. Please try again.");
      return;
    }

    router.replace("/");
    router.refresh();
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleLogout}
        className={
          className ??
          "min-h-11 rounded-[2px] border border-[#6B1E2E] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#6B1E2E] transition-colors hover:bg-[#6B1E2E] hover:text-[#FAF7F2] lg:min-h-0"
        }
      >
        {label}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
