"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ChevronRight, Clock3, Mail, MapPin, Phone } from "lucide-react";

interface ContactDetails {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

type ContactErrors = Partial<Record<keyof ContactDetails, string>>;

const emptyDetails: ContactDetails = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

function validate(details: ContactDetails): ContactErrors {
  const errors: ContactErrors = {};
  if (!details.name.trim()) errors.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (details.phone && !/^\d{10}$/.test(details.phone)) {
    errors.phone = "Enter a 10-digit phone number, or leave this blank.";
  }
  if (!details.subject.trim()) errors.subject = "Please add a subject.";
  if (!details.message.trim()) errors.message = "Please write a message.";
  return errors;
}

export default function ContactPage() {
  const [details, setDetails] = useState(emptyDetails);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [hasAttempted, setHasAttempted] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function updateField(field: keyof ContactDetails, value: string) {
    const nextDetails = { ...details, [field]: value };
    setDetails(nextDetails);
    if (hasAttempted) setErrors(validate(nextDetails));
    if (submitted) setSubmitted(false);
  }

  function validateField(field: keyof ContactDetails) {
    const message = validate(details)[field];
    setErrors((current) => {
      const next = { ...current };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate(details);
    setErrors(nextErrors);
    setHasAttempted(true);
    setSubmitted(false);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setDetails(emptyDetails);
    setErrors({});
    setHasAttempted(false);
    setSubmitted(true);
  }

  const inputClass =
    "mt-2 w-full rounded-[2px] border border-[#D6CFC3] bg-[#FAF7F2] px-3.5 py-3 text-sm text-[#222222] outline-none transition-colors placeholder:text-[#8A837A] focus:border-[#6B1E2E]";

  function renderField(
    field: keyof ContactDetails,
    label: string,
    options: {
      type?: string;
      inputMode?: "text" | "numeric" | "email" | "tel";
      multiline?: boolean;
      optional?: boolean;
    } = {}
  ) {
    const error = errors[field];
    const fieldId = `contact-${field}`;
    const sharedProps = {
      id: fieldId,
      name: field,
      value: details[field],
      onChange: (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
      ) => updateField(field, event.target.value),
      onBlur: () => validateField(field),
      "aria-invalid": Boolean(error),
      "aria-describedby": error ? `${fieldId}-error` : undefined,
      className: `${inputClass} ${error ? "border-red-600" : ""}`,
    };

    return (
      <div>
        <label
          htmlFor={fieldId}
          className="text-xs font-medium uppercase tracking-[0.12em] text-[#5C5752]"
        >
          {label}
          {options.optional && (
            <span className="ml-1 normal-case tracking-normal text-[#6E6860]">
              {" "}
              (optional)
            </span>
          )}
        </label>
        {options.multiline ? (
          <textarea {...sharedProps} rows={5} />
        ) : (
          <input
            {...sharedProps}
            type={options.type ?? "text"}
            inputMode={options.inputMode}
            autoComplete={
              field === "name" ? "name" : field === "email" ? "email" : "tel"
            }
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#6E6860]"
      >
        <Link href="/" className="transition-colors hover:text-[#6B1E2E]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        <span className="text-[#222222]">Contact</span>
      </nav>

      <h1 className="mt-5 font-serif text-3xl font-normal tracking-tight text-[#222222] sm:text-4xl">
        Talk to our studio
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5C5752]">
        Questions about a piece, an order, or the cloth itself? Leave us a note
        and we’ll get back to you.
      </p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-16">
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {submitted && (
            <p
              role="status"
              className="border border-[#B08D57]/50 bg-[#F1EADF] px-4 py-3 text-sm text-[#5C5752]"
            >
              Thank you, we will reply within 2 days
            </p>
          )}
          {renderField("name", "Name")}
          {renderField("email", "Email", {
            type: "email",
            inputMode: "email",
          })}
          {renderField("phone", "Phone", {
            inputMode: "numeric",
            optional: true,
          })}
          {renderField("subject", "Subject")}
          {renderField("message", "Message", { multiline: true })}
          <button
            type="submit"
            className="min-h-11 rounded-[2px] bg-[#6B1E2E] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] transition-colors hover:bg-[#541623] lg:min-h-0"
          >
            Send message
          </button>
        </form>

        <aside className="h-fit border border-[#B08D57]/45 bg-[#F1EADF] p-6 sm:p-7">
          <h2 className="font-serif text-2xl font-normal text-[#222222]">
            Visit or write
          </h2>
          <div className="mt-6 space-y-6 text-sm text-[#5C5752]">
            <div className="flex gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#6B1E2E]" strokeWidth={1.5} />
              <a
                href="mailto:studio@bloomatelier.com"
                className="transition-colors hover:text-[#6B1E2E]"
              >
                studio@bloomatelier.com
              </a>
            </div>
            <div className="flex gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#6B1E2E]" strokeWidth={1.5} />
              <a
                href="tel:+912248902180"
                className="transition-colors hover:text-[#6B1E2E]"
              >
                +91 22 4890 2180
              </a>
            </div>
            <div className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#6B1E2E]" strokeWidth={1.5} />
              <p>
                14 Kala Ghoda Lane, Fort,
                <br />
                Mumbai, Maharashtra 400001
              </p>
            </div>
            <div className="flex gap-3">
              <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-[#6B1E2E]" strokeWidth={1.5} />
              <p>
                Monday to Saturday
                <br />
                10:00 am – 7:00 pm
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
