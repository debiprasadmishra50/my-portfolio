import { stripLineBreaks, type Mail, type MailEnv } from "../mail-endpoint/mail.js";
import type { ContactRequest } from "./schema.js";

export { stripLineBreaks };
export type { Mail, MailEnv };

export function buildMail(data: ContactRequest, env: MailEnv): Mail {
  const name = stripLineBreaks(data.name);
  const subject = stripLineBreaks(data.subject);
  return {
    from: env.GMAIL_USER,
    to: env.CONTACT_TO,
    replyTo: data.email,
    subject: `[Portfolio] ${subject}`,
    text: `Name: ${name}\nEmail: ${data.email}\n\n${data.message}\n`,
  };
}
