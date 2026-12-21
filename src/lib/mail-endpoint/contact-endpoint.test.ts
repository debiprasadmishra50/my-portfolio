import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { sendMail, createTransport } = vi.hoisted(() => {
  const sendMail = vi.fn();
  return { sendMail, createTransport: vi.fn(() => ({ sendMail })) };
});
vi.mock("nodemailer", () => ({ default: { createTransport } }));

// CONTACT_IMPL lets the regression be proven against the pre-refactor handler (see red-report.md).
const IMPL = process.env.CONTACT_IMPL ?? "../../../api/contact.ts";

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  subject: "Hello there",
  message: "I would like to talk about a project.",
};

type Init = { method?: string; headers?: Record<string, string> };

async function call(init: Init = {}, body: unknown = valid) {
  const mod = (await import(/* @vite-ignore */ IMPL)) as {
    default: { fetch: (r: Request) => Promise<Response> };
  };
  const method = init.method ?? "POST";
  const req = new Request("https://example.com/api/contact", {
    method,
    headers: init.headers ?? { "content-type": "application/json" },
    body: method === "GET" ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
  return mod.default.fetch(req);
}

describe("api/contact (regression)", () => {
  beforeEach(() => {
    sendMail.mockReset().mockResolvedValue({});
    createTransport.mockClear();
    vi.stubEnv("GMAIL_USER", "me@gmail.com");
    vi.stubEnv("GMAIL_APP_PASSWORD", "pw");
    vi.stubEnv("CONTACT_TO", "inbox@example.com");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("sends one mail and returns 200 {ok:true} with no-store", async () => {
    const res = await call();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(sendMail).toHaveBeenCalledTimes(1);
    expect(sendMail).toHaveBeenCalledWith({
      from: "me@gmail.com",
      to: "inbox@example.com",
      replyTo: "ada@example.com",
      subject: "[Portfolio] Hello there",
      text: `Name: Ada Lovelace\nEmail: ada@example.com\n\n${valid.message}\n`,
    });
  });

  it("uses Gmail SMTP over TLS", async () => {
    await call();
    expect(createTransport).toHaveBeenCalledWith({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: "me@gmail.com", pass: "pw" },
    });
  });

  it("strips line breaks from name and subject (no header injection)", async () => {
    await call({}, { ...valid, name: "Ada\r\nBcc: x@y.z", subject: "Hi\nBcc: x@y.z" });
    const mail = sendMail.mock.calls[0][0] as { subject: string; text: string };
    expect(mail.subject).not.toMatch(/[\r\n]/);
    expect(mail.text.split("\n")[0]).toBe("Name: Ada Bcc: x@y.z");
  });

  it("405 with Allow: POST for non-POST", async () => {
    const res = await call({ method: "GET" });
    expect(res.status).toBe(405);
    expect(res.headers.get("Allow")).toBe("POST");
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(await res.json()).toEqual({ error: "method_not_allowed" });
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("400 invalid when content-type is not JSON", async () => {
    const res = await call({ headers: { "content-type": "text/plain" } });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "invalid" });
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });

  it("400 invalid when the body exceeds 10,000 characters", async () => {
    const res = await call({}, JSON.stringify({ ...valid, message: "x".repeat(10_001) }));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "invalid" });
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("400 invalid when the body is not JSON", async () => {
    const res = await call({}, "{nope");
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "invalid" });
  });

  it.each([
    ["missing name", { ...valid, name: "" }],
    ["bad email", { ...valid, email: "not-an-email" }],
    ["empty subject", { ...valid, subject: " " }],
    ["short message", { ...valid, message: "short" }],
    ["message over 5000", { ...valid, message: "m".repeat(5001) }],
  ])("400 invalid for %s", async (_n, body) => {
    const res = await call({}, body);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "invalid" });
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("honeypot: 200 {ok:true} and no mail, even if the rest is invalid", async () => {
    const res = await call({}, { name: "", website: "http://spam" });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("an empty honeypot string does not block a real send", async () => {
    const res = await call({}, { ...valid, website: "" });
    expect(res.status).toBe(200);
    expect(sendMail).toHaveBeenCalledTimes(1);
  });

  it.each(["GMAIL_USER", "GMAIL_APP_PASSWORD", "CONTACT_TO"])("500 server_error when %s is missing", async (key) => {
    vi.stubEnv(key, "");
    const res = await call();
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "server_error" });
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("502 send_failed when SMTP rejects", async () => {
    sendMail.mockRejectedValue(new Error("smtp down"));
    const res = await call();
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: "send_failed" });
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });
});
