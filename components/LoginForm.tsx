"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSafeReturnPath } from "@/lib/authRedirect";
import { createClient } from "@/lib/supabase/client";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError("Email or password is incorrect. Please try again.");
        return;
      }

      const next = getSafeReturnPath();
      router.replace(`/auth/redirect?next=${encodeURIComponent(next)}`);
      router.refresh();
    } catch (submitError) {
      console.error("Unable to sign in.", submitError);
      setError("We couldn't sign you in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass =
    "mt-2 min-h-11 w-full rounded-[2px] border border-[#D6CFC3] bg-[#FAF7F2] px-3.5 py-3 text-sm text-[#222222] outline-none transition-colors focus:border-[#6B1E2E]";

  return (
    <form onSubmit={handleSubmit} className="mt-7 space-y-5">
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <div>
        <label
          htmlFor="login-email"
          className="text-xs font-medium uppercase tracking-[0.12em] text-[#5C5752]"
        >
          Email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <label
          htmlFor="login-password"
          className="text-xs font-medium uppercase tracking-[0.12em] text-[#5C5752]"
        >
          Password
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className={inputClass}
        />
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="min-h-11 w-full rounded-[2px] bg-[#6B1E2E] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] transition-colors hover:bg-[#541623] disabled:cursor-wait disabled:opacity-70 lg:min-h-0"
      >
        {isSubmitting ? "Signing in..." : "Log in"}
      </button>
      <p className="text-center text-sm text-[#5C5752]">
        New to Bloom?{" "}
        <Link
          href="/signup"
          className="text-[#6B1E2E] underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
