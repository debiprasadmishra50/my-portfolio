import type { ContactRequest } from "./schema";

export type MailEnv = { GMAIL_USER: string; CONTACT_TO: string };

export type Mail = {
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  text: string;
};

/** Removes CR, LF, U+2028 and U+2029 so a value cannot inject mail headers. */
export function stripLineBreaks(value: string): string {
  return value.replace(/[\r\n\u2028\u2029]+/g, " ").trim();
}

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
