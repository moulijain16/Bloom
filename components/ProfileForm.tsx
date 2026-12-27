"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { INDIAN_STATES_AND_TERRITORIES } from "@/data/indianStates";
import { createClient } from "@/lib/supabase/client";

export interface ProfileFormValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  altMobile: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  state: string;
}

type ProfileField = keyof ProfileFormValues;
type EditableProfileField = Exclude<ProfileField, "email">;
type ProfileErrors = Partial<Record<ProfileField, string>>;

function validate(values: ProfileFormValues): ProfileErrors {
  const errors: ProfileErrors = {};

  if (!values.firstName.trim()) {
    errors.firstName = "Please enter your first name.";
  }
  if (!values.lastName.trim()) {
    errors.lastName = "Please enter your last name.";
  }
  if (!/^\d{10}$/.test(values.phone.trim())) {
    errors.phone = "Enter a 10-digit phone number.";
  }
  if (values.altMobile && !/^\d{10}$/.test(values.altMobile.trim())) {
    errors.altMobile = "Enter a 10-digit number, or leave this blank.";
  }
  if (!values.address.trim()) errors.address = "Please enter your address.";
  if (values.postalCode && !/^\d{6}$/.test(values.postalCode.trim())) {
    errors.postalCode = "Enter a 6-digit postal code.";
  }
  if (!values.country.trim()) errors.country = "Please enter your country.";

  return errors;
}

export default function ProfileForm({
  userId,
  initialValues,
}: {
  userId: string;
  initialValues: ProfileFormValues;
}) {
  const router = useRouter();
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function updateField(field: EditableProfileField, value: string) {
    const updated = { ...values, [field]: value };
    setValues(updated);
    setErrors(validate(updated));
    setFormError("");
    setSuccessMessage("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    setFormError("");
    setSuccessMessage("");
    if (Object.keys(validationErrors).length > 0) return;

    setIsSaving(true);
    try {
      const { data, error } = await createClient()
        .from("profiles")
        .update({
          first_name: values.firstName.trim(),
          last_name: values.lastName.trim(),
          phone: values.phone.trim(),
          alt_mobile: values.altMobile.trim() || null,
          address: values.address.trim(),
          city: values.city.trim() || null,
          postal_code: values.postalCode.trim() || null,
          country: values.country.trim(),
          state: values.state || null,
        })
        .eq("id", userId)
        .select("id")
        .maybeSingle();

      if (error) {
        console.error("Unable to update the profile.", error);
        setFormError("Unable to update your profile. Please try again.");
        return;
      }
      if (!data) {
        setFormError("We couldn't find your profile. Please contact support.");
        return;
      }

      setSuccessMessage("Profile updated");
      router.refresh();
    } catch (saveError) {
      console.error("Unable to update the profile.", saveError);
      setFormError("Unable to update your profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  const inputClass =
    "mt-2 min-h-11 w-full rounded-[2px] border border-[#D6CFC3] bg-[#FAF7F2] px-3.5 py-3 text-sm text-[#222222] outline-none transition-colors focus:border-[#6B1E2E]";

  function renderTextField(
    field: ProfileField,
    label: string,
    options: {
      type?: string;
      autoComplete?: string;
      inputMode?: "text" | "numeric" | "email" | "tel";
      required?: boolean;
      maxLength?: number;
      multiline?: boolean;
      readOnly?: boolean;
      wide?: boolean;
    } = {}
  ) {
    const error = errors[field];
    const fieldId = `profile-${field}`;
    const className = `${inputClass} ${error ? "border-red-600" : ""} ${
      options.readOnly ? "cursor-not-allowed text-[#6E6860]" : ""
    }`;
    const sharedProps = {
      id: fieldId,
      name: field,
      value: values[field],
      required: options.required,
      maxLength: options.maxLength,
      readOnly: options.readOnly,
      onChange:
        field === "email"
          ? undefined
          : (
              event: React.ChangeEvent<
                HTMLInputElement | HTMLTextAreaElement
              >
            ) => updateField(field, event.target.value),
      "aria-invalid": Boolean(error),
      "aria-describedby": error ? `${fieldId}-error` : undefined,
      className: options.multiline
        ? `${className} min-h-28 resize-y`
        : className,
    };

    return (
      <div className={options.wide ? "md:col-span-2" : undefined}>
        <label
          htmlFor={fieldId}
          className="text-xs font-medium uppercase tracking-[0.12em] text-[#5C5752]"
        >
          {label}
          {options.required ? "*" : ""}
        </label>
        {options.multiline ? (
          <textarea
            {...sharedProps}
            rows={4}
            autoComplete={options.autoComplete}
          />
        ) : (
          <input
            {...sharedProps}
            type={options.type ?? "text"}
            inputMode={options.inputMode}
            autoComplete={options.autoComplete}
          />
        )}
        {error && (
          <p id={`${fieldId}-error`} className="mt-1.5 text-xs text-red-700">
            {error}
          </p>
        )}
      </div>
    );
  }

  const stateError = errors.state;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {formError && (
        <p role="alert" className="text-sm text-red-700">
          {formError}
        </p>
      )}
      {successMessage && (
        <p
          role="status"
          className="border border-[#B08D57]/50 bg-[#F1EADF] px-4 py-3 text-sm text-[#5C5752]"
        >
          {successMessage}
        </p>
      )}

      <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
        {renderTextField("firstName", "First name", {
          required: true,
          autoComplete: "given-name",
        })}
        {renderTextField("lastName", "Last name", {
          required: true,
          autoComplete: "family-name",
        })}
        {renderTextField("email", "Email", {
          type: "email",
          autoComplete: "email",
          readOnly: true,
        })}
        {renderTextField("phone", "Phone number", {
          required: true,
          inputMode: "numeric",
          autoComplete: "tel",
          maxLength: 10,
        })}
        {renderTextField("altMobile", "Alternate mobile", {
          inputMode: "numeric",
          maxLength: 10,
        })}
        {renderTextField("address", "Address", {
          required: true,
          autoComplete: "street-address",
          multiline: true,
          wide: true,
        })}
        {renderTextField("city", "City", {
          autoComplete: "address-level2",
        })}
        {renderTextField("postalCode", "Postal code", {
          inputMode: "numeric",
          autoComplete: "postal-code",
          maxLength: 6,
        })}
        {renderTextField("country", "Country", {
          required: true,
          autoComplete: "country-name",
        })}
        <div>
          <label
            htmlFor="profile-state"
            className="text-xs font-medium uppercase tracking-[0.12em] text-[#5C5752]"
          >
            State
          </label>
          <select
            id="profile-state"
            name="state"
            value={values.state}
            onChange={(event) => updateField("state", event.target.value)}
            aria-invalid={Boolean(stateError)}
            aria-describedby={stateError ? "profile-state-error" : undefined}
            className={`${inputClass} ${stateError ? "border-red-600" : ""}`}
          >
            <option value="">Select a state or union territory</option>
            {INDIAN_STATES_AND_TERRITORIES.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
          {stateError && (
            <p id="profile-state-error" className="mt-1.5 text-xs text-red-700">
              {stateError}
            </p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={isSaving}
        className="min-h-11 rounded-[2px] bg-[#6B1E2E] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] transition-colors hover:bg-[#541623] disabled:cursor-wait disabled:opacity-70 lg:min-h-0"
      >
        {isSaving ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}
