"use client";

import { AlertCircle, CheckCircle2, Mail, Send } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useId, useState, type FormEvent } from "react";
import { categories, services } from "@/content";
import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
import { Select } from "@/components/ui/select";
import { createApiClient, type QuoteRequest } from "@/lib/api/generated";
import { budgetOptions, quoteSchema, timelineOptions } from "@/lib/quote/schema";

type Field = "name" | "email" | "service" | "budget" | "timeline" | "message";
type Status = "idle" | "sending" | "success" | "error";
type FieldErrors = Partial<Record<Field, string>>;
type FormValues = Record<Field | "website", string>;

const FIELDS: readonly Field[] = ["name", "email", "service", "budget", "timeline", "message"];

const FIELD_ERRORS: Record<Field, string> = {
  name: "Enter your name (up to 100 characters).",
  email: "Enter a valid email address, like name@example.com.",
  service: "Choose a service, or pick “Other / not sure”.",
  budget: "Choose a budget range.",
  timeline: "Choose a timeline.",
  message: "Describe what you need in at least 10 characters (up to 5,000).",
};

const { name: nameField, email: emailField, message: messageField } = quoteSchema.shape;
const MAX_LENGTH = {
  name: nameField.maxLength ?? undefined,
  email: emailField.in.maxLength ?? undefined,
  message: messageField.maxLength ?? undefined,
};

const OTHER: ComboboxOption = { value: "other", label: "Other / not sure", keywords: ["unsure", "something else"] };

const SERVICE_OPTIONS: readonly ComboboxOption[] = [
  ...services.map((service) => ({
    value: service.slug,
    label: service.title,
    group: categories.find((category) => category.id === service.category)?.title,
    keywords: service.keywords,
  })),
  OTHER,
];

/** A `?service=` value is used only when it is a known option; anything else is ignored silently. */
function knownService(slug: string | null): string {
  return slug && SERVICE_OPTIONS.some((option) => option.value === slug) ? slug : "";
}

const inputClass =
  "mt-2 block w-full rounded-xl border border-line-strong bg-bg px-4 py-3 text-ink placeholder:text-muted transition-colors hover:border-brand focus:border-brand aria-[invalid=true]:border-brand-2";

function readForm(form: HTMLFormElement): FormValues {
  const data = new FormData(form);
  const value = (key: string) => String(data.get(key) ?? "");
  return {
    name: value("name"),
    email: value("email"),
    service: value("service"),
    budget: value("budget"),
    timeline: value("timeline"),
    message: value("message"),
    website: value("website"),
  };
}

function validate(values: FormValues): { errors: FieldErrors; body?: QuoteRequest } {
  const result = quoteSchema.safeParse(values);
  if (result.success) {
    // budget and timeline were just checked against the same closed lists `QuoteRequest` declares.
    const body = result.data as QuoteRequest;
    return { errors: {}, body };
  }
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (typeof field === "string" && (FIELDS as readonly string[]).includes(field)) {
      errors[field as Field] = FIELD_ERRORS[field as Field];
    }
  }
  return { errors };
}

function serviceTitle(slug: string): string {
  return SERVICE_OPTIONS.find((option) => option.value === slug)?.label ?? slug;
}

/** mailto: link prefilled with what the visitor typed, for when the API can't deliver the request. */
function mailtoFallback(to: string, values: FormValues): string {
  const subject = `Quote request: ${serviceTitle(values.service)}`;
  const budget = budgetOptions.find((option) => option.value === values.budget)?.label ?? values.budget;
  const timeline = timelineOptions.find((option) => option.value === values.timeline)?.label ?? values.timeline;
  const body = `${values.message}\n\nBudget: ${budget}\nTimeline: ${timeline}\n\n${values.name} (${values.email})`;
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

type QuoteFormProps = { fallbackEmail: string };

function QuoteFormFields({ fallbackEmail, initialService }: QuoteFormProps & { initialService: string }) {
  const id = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [service, setService] = useState(initialService);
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

    const { errors: fieldErrors, body } = validate(values);
    setErrors(fieldErrors);
    const firstInvalid = FIELDS.find((field) => fieldErrors[field]);
    if (firstInvalid || !body) {
      // The service value lives in a hidden input; focus its visible combobox input instead.
      if (firstInvalid) document.getElementById(fieldId(firstInvalid))?.focus();
      return;
    }

    // Honeypot filled: act as if it worked and send nothing (gives bots no signal).
    if (values.website) {
      form.reset();
      setService("");
      setStatus("success");
      return;
    }

    setStatus("sending");
    try {
      await createApiClient({ baseUrl: "" }).createQuote(body);
      form.reset();
      setService("");
      setStatus("success");
    } catch {
      setFallbackHref(mailtoFallback(fallbackEmail, values));
      setStatus("error");
    }
  }

  const sending = status === "sending";
  const describe = (field: Field) => ({
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? errorId(field) : undefined,
  });
  const fieldError = (field: Field) =>
    errors[field] ? (
      <p id={errorId(field)} className="mt-2 flex items-start gap-1.5 text-sm text-ink">
        <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-2" />
        {errors[field]}
      </p>
    ) : null;

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
      <p className="text-sm text-muted sm:col-span-2">All fields are required.</p>

      <div>
        <label htmlFor={fieldId("name")} className="text-sm font-semibold text-ink">
          Name
        </label>
        <input
          id={fieldId("name")}
          name="name"
          type="text"
          required
          autoComplete="name"
          maxLength={MAX_LENGTH.name}
          onChange={() => clearError("name")}
          className={inputClass}
          {...describe("name")}
        />
        {fieldError("name")}
      </div>

      <div>
        <label htmlFor={fieldId("email")} className="text-sm font-semibold text-ink">
          Email
        </label>
        <input
          id={fieldId("email")}
          name="email"
          type="email"
          inputMode="email"
          required
          autoComplete="email"
          maxLength={MAX_LENGTH.email}
          onChange={() => clearError("email")}
          className={inputClass}
          {...describe("email")}
        />
        {fieldError("email")}
      </div>

      <Combobox
        id={fieldId("service")}
        name="service"
        label="Service"
        options={SERVICE_OPTIONS}
        value={service}
        onChange={(next) => {
          setService(next);
          clearError("service");
        }}
        error={errors.service}
        required
        placeholder="Type to search services"
        emptyText="No matching service"
        className="sm:col-span-2"
      />

      <div>
        <label htmlFor={fieldId("budget")} className="text-sm font-semibold text-ink">
          Budget (USD)
        </label>
        <Select
          id={fieldId("budget")}
          name="budget"
          required
          defaultValue=""
          onChange={() => clearError("budget")}
          placeholder="Select a range"
          options={budgetOptions}
          {...describe("budget")}
        />
        {fieldError("budget")}
      </div>

      <div>
        <label htmlFor={fieldId("timeline")} className="text-sm font-semibold text-ink">
          Timeline
        </label>
        <Select
          id={fieldId("timeline")}
          name="timeline"
          required
          defaultValue=""
          onChange={() => clearError("timeline")}
          placeholder="Select a timeline"
          options={timelineOptions}
          {...describe("timeline")}
        />
        {fieldError("timeline")}
      </div>

      <div className="sm:col-span-2">
        <label htmlFor={fieldId("message")} className="text-sm font-semibold text-ink">
          What do you need?
        </label>
        <textarea
          id={fieldId("message")}
          name="message"
          required
          rows={6}
          maxLength={MAX_LENGTH.message}
          onChange={() => clearError("message")}
          className={`${inputClass} resize-y`}
          {...describe("message")}
        />
        {fieldError("message")}
      </div>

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
          {sending ? "Sending…" : "Send request"}
        </button>

        <div role="status" aria-live="polite" className="text-sm text-ink">
          {status === "sending" && <p>Sending your request…</p>}
          {status === "success" && (
            <p className="flex items-start gap-1.5">
              <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-available" />
              Thanks, your request was sent. I&apos;ll reply by email.
            </p>
          )}
          {status === "error" && (
            <p className="flex flex-wrap items-start gap-x-1.5 gap-y-1">
              <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-2" />
              <span>Your request couldn&apos;t be sent. Your entries are kept, so you can try again.</span>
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

function QuoteFormWithServiceParam(props: QuoteFormProps) {
  const initialService = knownService(useSearchParams().get("service"));
  return <QuoteFormFields {...props} initialService={initialService} />;
}

/**
 * Quote request form posting to the `/api/quote` Vercel Function. `?service=<slug>` preselects the service after
 * hydration; the prerendered HTML (the Suspense fallback) is the same form with no service chosen.
 */
export function QuoteForm(props: QuoteFormProps) {
  return (
    <Suspense fallback={<QuoteFormFields {...props} initialService="" />}>
      <QuoteFormWithServiceParam {...props} />
    </Suspense>
  );
}
