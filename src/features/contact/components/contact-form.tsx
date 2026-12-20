"use client";

import { AlertCircle, CheckCircle2, Mail, Send } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { createApiClient } from "@/lib/api/generated";
import { contactSchema, type ContactRequest } from "@/lib/contact/schema";

type Field = "name" | "email" | "subject" | "message";
type Status = "idle" | "sending" | "success" | "error";
type FieldErrors = Partial<Record<Field, string>>;

const FIELDS: readonly Field[] = ["name", "email", "subject", "message"];

const { name, email, subject, message } = contactSchema.shape;
const MAX_LENGTH: Record<Field, number | undefined> = {
  name: name.maxLength ?? undefined,
  email: email.in.maxLength ?? undefined,
  subject: subject.maxLength ?? undefined,
  message: message.maxLength ?? undefined,
};

const FIELD_ERRORS: Record<Field, string> = {
  name: "Enter your name (up to 100 characters).",
  email: "Enter a valid email address, like name@example.com.",
  subject: "Enter a subject (up to 150 characters).",
  message: "Write a message of at least 10 characters (up to 5,000).",
};

const inputClass =
  "mt-2 block w-full rounded-xl border border-line-strong bg-bg px-4 py-3 text-ink placeholder:text-muted transition-colors hover:border-brand focus:border-brand aria-[invalid=true]:border-brand-2";

function readForm(form: HTMLFormElement): ContactRequest {
  const data = new FormData(form);
  const value = (key: string) => String(data.get(key) ?? "");
  return {
    name: value("name"),
    email: value("email"),
    subject: value("subject"),
    message: value("message"),
    website: value("website"),
  };
}

function validate(values: ContactRequest): FieldErrors {
  const result = contactSchema.safeParse(values);
  if (result.success) return {};
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (typeof field === "string" && (FIELDS as readonly string[]).includes(field)) {
      errors[field as Field] = FIELD_ERRORS[field as Field];
    }
  }
  return errors;
}

/** mailto: link prefilled with what the visitor typed, for when the API can't deliver the message. */
function mailtoFallback(to: string, values: ContactRequest): string {
  const body = `${values.message}\n\n${values.name} (${values.email})`;
  return `mailto:${to}?subject=${encodeURIComponent(values.subject)}&body=${encodeURIComponent(body)}`;
}

/** Contact form posting to the `/api/contact` Vercel Function. Falls back to a prefilled mailto: link on any failure. */
export function ContactForm({ fallbackEmail }: { fallbackEmail: string }) {
  const id = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [fallbackHref, setFallbackHref] = useState(`mailto:${fallbackEmail}`);

  const fieldId = (field: Field | "website") => `${id}-${field}`;
  const errorId = (field: Field) => `${id}-${field}-error`;

  function clearError(field: Field) {
    if (!errors[field]) return;
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const values = readForm(form);

    const fieldErrors = validate(values);
    setErrors(fieldErrors);
    const firstInvalid = FIELDS.find((field) => fieldErrors[field]);
    if (firstInvalid) {
      const element = form.elements.namedItem(firstInvalid);
      if (element instanceof HTMLElement) element.focus();
      return;
    }

    // Honeypot filled: act as if it worked and send nothing (gives bots no signal).
    if (values.website) {
      form.reset();
      setStatus("success");
      return;
    }

    setStatus("sending");
    try {
      await createApiClient({ baseUrl: "" }).createContact(values);
      form.reset();
      setStatus("success");
    } catch {
      setFallbackHref(mailtoFallback(fallbackEmail, values));
      setStatus("error");
    }
  }

  const sending = status === "sending";

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
      {/* Read before the first field; each input also carries `required`, so this is not repeated per field. */}
      <p className="text-sm text-muted sm:col-span-2">All fields are required.</p>

      {FIELDS.map((field) => {
        const isMessage = field === "message";
        const label = field[0].toUpperCase() + field.slice(1);
        const shared = {
          id: fieldId(field),
          name: field,
          required: true,
          maxLength: MAX_LENGTH[field],
          "aria-invalid": errors[field] ? true : undefined,
          "aria-describedby": errors[field] ? errorId(field) : undefined,
          onChange: () => clearError(field),
          className: inputClass,
        };
        return (
          <div key={field} className={isMessage || field === "subject" ? "sm:col-span-2" : undefined}>
            <label htmlFor={fieldId(field)} className="text-sm font-semibold text-ink">
              {label}
            </label>
            {isMessage ? (
              <textarea {...shared} rows={6} className={`${inputClass} resize-y`} />
            ) : (
              <input
                {...shared}
                type={field === "email" ? "email" : "text"}
                autoComplete={field === "name" ? "name" : field === "email" ? "email" : "off"}
                inputMode={field === "email" ? "email" : undefined}
              />
            )}
            {errors[field] && (
              <p id={errorId(field)} className="mt-2 flex items-start gap-1.5 text-sm text-ink">
                <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-2" />
                {errors[field]}
              </p>
            )}
          </div>
        );
      })}

      {/* Honeypot: hidden from people and assistive tech; bots that fill it are answered with a silent success. */}
      <div aria-hidden="true" className="sr-only">
        <label htmlFor={fieldId("website")}>Website</label>
        <input id={fieldId("website")} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center">
        <button
          type="submit"
          aria-disabled={sending || undefined}
          className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full bg-brand-gradient px-6 py-2.5 text-sm font-semibold text-on-brand shadow-[0_8px_30px_-8px_var(--color-glow-brand-2)] transition duration-200 hover:-translate-y-0.5 aria-disabled:cursor-wait aria-disabled:opacity-70 sm:text-base"
        >
          <Send aria-hidden="true" className="size-4" />
          {sending ? "Sending…" : "Send message"}
        </button>

        <div role="status" aria-live="polite" className="text-sm text-ink">
          {status === "sending" && <p>Sending your message…</p>}
          {status === "success" && (
            <p className="flex items-start gap-1.5">
              <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-available" />
              Thanks, your message was sent. I&apos;ll reply by email.
            </p>
          )}
          {status === "error" && (
            <p className="flex flex-wrap items-start gap-x-1.5 gap-y-1">
              <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-2" />
              <span>Your message couldn&apos;t be sent.</span>
              <a
                href={fallbackHref}
                className="inline-flex items-center gap-1.5 font-semibold text-brand underline underline-offset-4 hover:text-brand-2"
              >
                <Mail aria-hidden="true" className="size-4" />
                Email it to me instead
              </a>
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
