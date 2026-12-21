import { describe, expect, it, vi } from "vitest";

vi.mock("../../content/services.js", () => ({
  serviceSlugs: ["architecture-review"],
  getService: (slug: string) => (slug === "architecture-review" ? { slug, title: "Architecture Review" } : undefined),
}));

import { buildQuoteMail } from "./mail";

const env = { GMAIL_USER: "me@gmail.com", CONTACT_TO: "inbox@example.com" };
const data = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  service: "architecture-review",
  budget: "25k-plus",
  timeline: "asap",
  message: "Please review our system.",
};

describe("buildQuoteMail", () => {
  it("addresses the mail to CONTACT_TO from GMAIL_USER, reply-to the client", () => {
    const mail = buildQuoteMail(data, env);
    expect(mail.from).toBe("me@gmail.com");
    expect(mail.to).toBe("inbox@example.com");
    expect(mail.replyTo).toBe("ada@example.com");
  });

  it("puts the service title and name in the subject", () => {
    const mail = buildQuoteMail(data, env);
    expect(mail.subject).toContain("Architecture Review");
    expect(mail.subject).toContain("Ada Lovelace");
  });

  it("writes a plain-text body with service, budget, timeline, email and message", () => {
    const { text } = buildQuoteMail(data, env);
    expect(text).toContain("Architecture Review");
    expect(text).toContain("$25k+");
    expect(text).toContain("As soon as possible");
    expect(text).toContain("ada@example.com");
    expect(text).toContain("Please review our system.");
  });

  it("labels the 'other' service", () => {
    const mail = buildQuoteMail({ ...data, service: "other" }, env);
    expect(mail.subject.toLowerCase()).toContain("other");
  });

  it("cannot inject headers through newlines in the name", () => {
    const mail = buildQuoteMail({ ...data, name: "Ada\r\nBcc: evil@x.com\u2028More" }, env);
    expect(mail.subject).not.toMatch(/[\r\n\u2028\u2029]/);
    expect(mail.text.split("\n").some((l) => l.startsWith("Bcc:"))).toBe(false);
  });
});
