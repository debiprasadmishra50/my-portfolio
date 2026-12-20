import nodemailer from "nodemailer";
import { buildMail } from "../src/lib/contact/mail.js";
import { contactSchema } from "../src/lib/contact/schema.js";

const MAX_BODY_CHARS = 10_000;

function json(body: unknown, status: number, headers: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

const invalid = () => json({ error: "invalid" }, 400);

const handler = {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== "POST") {
      return json({ error: "method_not_allowed" }, 405, { Allow: "POST" });
    }

    try {
      if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
        return invalid();
      }
      const declared = Number(request.headers.get("content-length"));
      if (Number.isFinite(declared) && declared > MAX_BODY_CHARS) return invalid();

      const text = await request.text();
      if (text.length > MAX_BODY_CHARS) return invalid();

      let body: unknown;
      try {
        body = JSON.parse(text);
      } catch {
        return invalid();
      }

      // Honeypot first: bots get the same 200 as a real send, and no mail.
      if (
        typeof body === "object" &&
        body !== null &&
        typeof (body as { website?: unknown }).website === "string" &&
        (body as { website: string }).website !== ""
      ) {
        return json({ ok: true }, 200);
      }

      const parsed = contactSchema.safeParse(body);
      if (!parsed.success) return invalid();

      const { GMAIL_USER, GMAIL_APP_PASSWORD, CONTACT_TO } = process.env;
      if (!GMAIL_USER || !GMAIL_APP_PASSWORD || !CONTACT_TO) {
        console.error("contact: mail configuration missing");
        return json({ error: "server_error" }, 500);
      }

      const transport = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
      });

      try {
        await transport.sendMail(buildMail(parsed.data, { GMAIL_USER, CONTACT_TO }));
      } catch {
        console.error("contact: smtp send failed");
        return json({ error: "send_failed" }, 502);
      }
      return json({ ok: true }, 200);
    } catch {
      console.error("contact: unexpected error");
      return json({ error: "server_error" }, 500);
    }
  },
};

export default handler;
