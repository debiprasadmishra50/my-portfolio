import { getService } from "../../content/services.js";
import { stripLineBreaks, type Mail, type MailEnv } from "../mail-endpoint/mail.js";
import { budgetOptions, timelineOptions, type QuoteRequest } from "./schema.js";

const labelOf = (options: readonly { value: string; label: string }[], value: string) =>
  options.find((o) => o.value === value)?.label ?? value;

export function buildQuoteMail(data: QuoteRequest, env: MailEnv): Mail {
  const name = stripLineBreaks(data.name);
  // The title comes from the validated slug, never from client text.
  const service = data.service === "other" ? "Other / not sure" : (getService(data.service)?.title ?? data.service);
  return {
    from: env.GMAIL_USER,
    to: env.CONTACT_TO,
    replyTo: data.email,
    subject: `[Portfolio quote] ${stripLineBreaks(service)} - ${name}`,
    text:
      `Service: ${service}\n` +
      `Budget: ${labelOf(budgetOptions, data.budget)}\n` +
      `Timeline: ${labelOf(timelineOptions, data.timeline)}\n` +
      `Name: ${name}\nEmail: ${data.email}\n\n${data.message}\n`,
  };
}
