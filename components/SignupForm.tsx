"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { INDIAN_STATES_AND_TERRITORIES } from "@/data/indianStates";
import { getSafeReturnPath } from "@/lib/authRedirect";
import { createClient } from "@/lib/supabase/client";

interface SignupValues {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  altMobile: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  state: string;
  acceptedTerms: boolean;
}

type SignupField = keyof SignupValues;
type TextSignupField = Exclude<SignupField, "acceptedTerms">;
type SignupErrors = Partial<Record<SignupField, string>>;

const emptyValues: SignupValues = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  phone: "",
  altMobile: "",
  address: "",
  city: "",
  postalCode: "",
  country: "India",
  state: "",
  acceptedTerms: false,
};

function validate(values: SignupValues): SignupErrors {
  const errors: SignupErrors = {};

  if (!values.firstName.trim()) {
    errors.firstName = "Please enter your first name.";
  }
  if (!values.lastName.trim()) {
    errors.lastName = "Please enter your last name.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (values.password.length < 8) {
    errors.password = "Use at least 8 characters.";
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
  if (!values.acceptedTerms) {
    errors.acceptedTerms = "Please agree to the Terms & Conditions.";
  }

  return errors;
}

export default function SignupForm() {
  const router = useRouter();
  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState<SignupErrors>({});
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField<K extends SignupField>(
    field: K,
    value: SignupValues[K]
  ) {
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

    setIsSubmitting(true);
    try {
      const supabase = createClient();
      const { data, error: signupError } = await supabase.auth.signUp({
        email: values.email.trim(),
        password: values.password,
        options: {
          data: {
            first_name: values.firstName.trim(),
            last_name: values.lastName.trim(),
            phone: values.phone.trim(),
            alt_mobile: values.altMobile.trim(),
            address: values.address.trim(),
            city: values.city.trim(),
            postal_code: values.postalCode.trim(),
            country: values.country.trim(),
            state: values.state,
          },
        },
      });

      if (signupError) {
        setFormError(signupError.message);
        return;
      }

      if (data.session) {
        const next = getSafeReturnPath();
        router.replace(`/auth/redirect?next=${encodeURIComponent(next)}`);
        router.refresh();
        return;
      }

      setValues(emptyValues);
      setErrors({});
      setSuccessMessage(
        "Your account is ready. Check your email to confirm your address."
      );
    } catch (submitError) {
      console.error("Unable to create an account.", submitError);
      setFormError("We couldn't create your account. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClass =
    "mt-2 min-h-11 w-full rounded-[2px] border border-[#D6CFC3] bg-[#FAF7F2] px-3.5 py-3 text-sm text-[#222222] outline-none transition-colors focus:border-[#6B1E2E]";

  function renderTextField(
    field: TextSignupField,
    label: string,
    options: {
      type?: string;
      autoComplete?: string;
      inputMode?: "text" | "numeric" | "email" | "tel";
      required?: boolean;
      minLength?: number;
      maxLength?: number;
      multiline?: boolean;
      wide?: boolean;
    } = {}
  ) {
    const error = errors[field];
    const fieldId = `signup-${field}`;
    const className = `${inputClass} ${error ? "border-red-600" : ""}`;
    const sharedProps = {
      id: fieldId,
      name: field,
      value: values[field],
      required: options.required,
      minLength: options.minLength,
      maxLength: options.maxLength,
      onChange: (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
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
  const termsError = errors.acceptedTerms;

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-6">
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
          required: true,
          type: "email",
          inputMode: "email",
          autoComplete: "email",
        })}
        {renderTextField("password", "Password", {
          required: true,
          minLength: 8,
          type: "password",
          autoComplete: "new-password",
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
            htmlFor="signup-state"
            className="text-xs font-medium uppercase tracking-[0.12em] text-[#5C5752]"
          >
            State
          </label>
          <select
            id="signup-state"
            name="state"
            value={values.state}
            onChange={(event) => updateField("state", event.target.value)}
            aria-invalid={Boolean(stateError)}
            aria-describedby={stateError ? "signup-state-error" : undefined}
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
            <p id="signup-state-error" className="mt-1.5 text-xs text-red-700">
              {stateError}
            </p>
          )}
        </div>
      </div>

      <div>
        <label className="flex items-start gap-3 text-sm leading-relaxed text-[#5C5752]">
          <input
            type="checkbox"
            checked={values.acceptedTerms}
            required
            onChange={(event) =>
              updateField("acceptedTerms", event.target.checked)
            }
            aria-invalid={Boolean(termsError)}
            aria-describedby={termsError ? "signup-terms-error" : undefined}
            className="mt-1 h-4 w-4 shrink-0 accent-[#6B1E2E]"
          />
          <span>
            I have read and agree to the{" "}
            <Link
              href="/privacy"
              className="text-[#6B1E2E] underline underline-offset-4"
            >
              Terms &amp; Conditions
            </Link>
          </span>
        </label>
        {termsError && (
          <p id="signup-terms-error" className="mt-1.5 text-xs text-red-700">
            {termsError}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="min-h-11 w-full rounded-[2px] bg-[#6B1E2E] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] transition-colors hover:bg-[#541623] disabled:cursor-wait disabled:opacity-70 lg:min-h-0"
      >
        {isSubmitting ? "Creating account..." : "Create account"}
      </button>
      <p className="text-center text-sm text-[#5C5752]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="text-[#6B1E2E] underline underline-offset-4"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
