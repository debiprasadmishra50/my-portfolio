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
