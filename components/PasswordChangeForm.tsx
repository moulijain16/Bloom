"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

const inputClass =
  "mt-2 min-h-11 w-full rounded-[2px] border border-[#D6CFC3] bg-[#FAF7F2] px-3.5 py-3 text-sm text-[#222222] outline-none transition-colors focus:border-[#6B1E2E]";

export default function PasswordChangeForm({ email }: { email: string }) {
  const [isChanging, setIsChanging] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function cancelChange() {
    setIsChanging(false);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setErrorMessage("");
    setSuccessMessage("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    if (newPassword.length < 8) {
      setErrorMessage("Your new password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage("The new passwords do not match.");
      return;
    }

    setIsSaving(true);
    try {
      const supabase = createClient();
      const { error: verificationError } =
        await supabase.auth.signInWithPassword({
          email,
          password: currentPassword,
        });
      if (verificationError) {
        setErrorMessage(
          verificationError.code === "invalid_credentials"
            ? "Your current password is incorrect."
            : "We couldn't verify your current password. Please try again."
        );
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (updateError) {
        console.error("Unable to update the account password.", updateError);
        setErrorMessage("Unable to update your password. Please try again.");
        return;
      }

      setSuccessMessage("Password updated.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setIsChanging(false);
    } catch (error) {
      console.error("Unable to update the account password.", error);
      setErrorMessage("Unable to update your password. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="mt-7 border-t border-[#B08D57]/45 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xs font-medium uppercase tracking-[0.12em] text-[#5C5752]">
            Password
          </h2>
          <p className="mt-2 text-sm tracking-[0.18em] text-[#222222]">
            ••••••••
          </p>
        </div>
        {!isChanging && (
          <button
            type="button"
            onClick={() => {
              setSuccessMessage("");
              setIsChanging(true);
            }}
            className="inline-flex min-h-11 items-center text-sm text-[#6B1E2E] underline underline-offset-4"
          >
            Change
          </button>
        )}
      </div>

      {successMessage && (
        <p role="status" className="mt-4 text-sm text-green-800">
          {successMessage}
        </p>
      )}

      {isChanging && (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <label className="block">
            <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#5C5752]">
              Current password
            </span>
            <input
              type="password"
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#5C5752]">
              New password
            </span>
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#5C5752]">
              Confirm new password
            </span>
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className={inputClass}
            />
          </label>
          {errorMessage && (
            <p role="alert" className="text-sm text-red-700">
              {errorMessage}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="min-h-11 rounded-[2px] bg-[#6B1E2E] px-5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF7F2] transition-colors hover:bg-[#541623] disabled:opacity-60"
            >
              {isSaving ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              onClick={cancelChange}
              disabled={isSaving}
              className="min-h-11 rounded-[2px] border border-[#6B1E2E] px-5 text-xs font-medium uppercase tracking-[0.14em] text-[#6B1E2E] disabled:opacity-60"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
