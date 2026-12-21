import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { sendMail, createTransport } = vi.hoisted(() => {
  const sendMail = vi.fn();
  return { sendMail, createTransport: vi.fn(() => ({ sendMail })) };
});
vi.mock("nodemailer", () => ({ default: { createTransport } }));
vi.mock("../../content/services.js", () => {
  const services = [
    { slug: "architecture-review", title: "Architecture Review" },
    { slug: "tokenomics-design", title: "Tokenomics Design" },
  ];
  return {
    serviceSlugs: services.map((s) => s.slug),
    getService: (slug: string) => services.find((s) => s.slug === slug),
  };
});

import handler from "../../../api/quote";

const valid = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  service: "architecture-review",
  budget: "10k-25k",
  timeline: "1-3-months",
  message: "We need a review of our platform architecture.",
};

function call(opts: { method?: string; headers?: Record<string, string>; body?: unknown } = {}) {
  const method = opts.method ?? "POST";
  const body = "body" in opts ? opts.body : valid;
  return handler.fetch(
    new Request("https://example.com/api/quote", {
      method,
      headers: opts.headers ?? { "content-type": "application/json" },
      body: method === "GET" ? undefined : typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

describe("POST /api/quote", () => {
  beforeEach(() => {
    sendMail.mockReset().mockResolvedValue({});
    vi.stubEnv("GMAIL_USER", "me@gmail.com");
    vi.stubEnv("GMAIL_APP_PASSWORD", "pw");
    vi.stubEnv("CONTACT_TO", "inbox@example.com");
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("valid body: 200 {ok:true}, one mail to CONTACT_TO with details and reply-to the client", async () => {
    const res = await call();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(sendMail).toHaveBeenCalledTimes(1);
    const mail = sendMail.mock.calls[0][0] as { to: string; replyTo: string; subject: string; text: string };
    expect(mail.to).toBe("inbox@example.com");
    expect(mail.replyTo).toBe("ada@example.com");
    expect(mail.subject).toContain("Architecture Review");
    expect(mail.text).toContain("Architecture Review");
    expect(mail.text).toContain("$10k - $25k");
    expect(mail.text).toContain("1-3 months");
    expect(mail.text).toContain(valid.message);
  });

  it("accepts service 'other'", async () => {
    const res = await call({ body: { ...valid, service: "other" } });
    expect(res.status).toBe(200);
    expect(sendMail).toHaveBeenCalledTimes(1);
  });

  it("405 with Allow: POST for non-POST", async () => {
    const res = await call({ method: "GET" });
    expect(res.status).toBe(405);
    expect(res.headers.get("Allow")).toBe("POST");
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(await res.json()).toEqual({ error: "method_not_allowed" });
  });

  it("400 invalid for non-JSON content-type", async () => {
    const res = await call({ headers: { "content-type": "text/plain" } });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "invalid" });
  });

  it("400 invalid for body over 10,000 characters", async () => {
    const res = await call({ body: JSON.stringify({ ...valid, message: "x".repeat(10_001) }) });
    expect(res.status).toBe(400);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("400 invalid for malformed JSON", async () => {
    const res = await call({ body: "{nope" });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "invalid" });
  });

  it.each([
    ["unknown service", { ...valid, service: "does-not-exist" }],
    ["bad email", { ...valid, email: "nope" }],
    ["bad budget", { ...valid, budget: "1m" }],
    ["bad timeline", { ...valid, timeline: "yesterday" }],
    ["short message", { ...valid, message: "short" }],
  ])("400 invalid for %s", async (_n, body) => {
    const res = await call({ body });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "invalid" });
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("honeypot: 200 and no mail", async () => {
    const res = await call({ body: { ...valid, website: "http://spam" } });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(sendMail).not.toHaveBeenCalled();
  });

  it.each(["GMAIL_USER", "GMAIL_APP_PASSWORD", "CONTACT_TO"])("500 server_error when %s is missing", async (key) => {
    vi.stubEnv(key, "");
    const res = await call();
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "server_error" });
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });

  it("502 send_failed when SMTP rejects", async () => {
    sendMail.mockRejectedValue(new Error("smtp down"));
    const res = await call();
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: "send_failed" });
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });
});
