import { describe, expect, it } from "vitest";

import { createQuoteSchema, quoteSchema } from "./schema";

const valid = {
  name: "Ada",
  email: "ada@example.com",
  service: "architecture-review",
  budget: "unsure",
  timeline: "flexible",
  message: "A message long enough.",
};

describe("quoteSchema", () => {
  it("accepts a valid request", () => {
    expect(quoteSchema.safeParse(valid).success).toBe(true);
  });

  it("accepts any non-empty service up to 100 chars (slug-agnostic)", () => {
    expect(quoteSchema.safeParse({ ...valid, service: "anything-at-all" }).success).toBe(true);
    expect(quoteSchema.safeParse({ ...valid, service: "s".repeat(100) }).success).toBe(true);
    expect(quoteSchema.safeParse({ ...valid, service: "" }).success).toBe(false);
    expect(quoteSchema.safeParse({ ...valid, service: "s".repeat(101) }).success).toBe(false);
  });

  it("rejects an invalid email", () => {
    expect(quoteSchema.safeParse({ ...valid, email: "ada@" }).success).toBe(false);
  });

  it.each(["unsure", "lt-5k", "5k-10k", "10k-25k", "25k-plus"])("accepts budget %s", (budget) => {
    expect(quoteSchema.safeParse({ ...valid, budget }).success).toBe(true);
  });
  it("rejects an unknown budget", () => {
    expect(quoteSchema.safeParse({ ...valid, budget: "free" }).success).toBe(false);
  });

  it.each(["asap", "1-3-months", "3-6-months", "flexible"])("accepts timeline %s", (timeline) => {
    expect(quoteSchema.safeParse({ ...valid, timeline }).success).toBe(true);
  });
  it("rejects an unknown timeline", () => {
    expect(quoteSchema.safeParse({ ...valid, timeline: "never" }).success).toBe(false);
  });

  it("enforces length limits", () => {
    expect(quoteSchema.safeParse({ ...valid, name: "" }).success).toBe(false);
    expect(quoteSchema.safeParse({ ...valid, name: "n".repeat(101) }).success).toBe(false);
    expect(quoteSchema.safeParse({ ...valid, name: "n".repeat(100) }).success).toBe(true);
    expect(quoteSchema.safeParse({ ...valid, message: "123456789" }).success).toBe(false);
    expect(quoteSchema.safeParse({ ...valid, message: "1234567890" }).success).toBe(true);
    expect(quoteSchema.safeParse({ ...valid, message: "m".repeat(5001) }).success).toBe(false);
    expect(quoteSchema.safeParse({ ...valid, message: "m".repeat(5000) }).success).toBe(true);
    expect(quoteSchema.safeParse({ ...valid, email: `${"a".repeat(250)}@example.com` }).success).toBe(false);
  });

  it("trims the message before checking its minimum length", () => {
    expect(quoteSchema.safeParse({ ...valid, message: "   short   " }).success).toBe(false);
  });

  it("allows an optional honeypot field", () => {
    expect(quoteSchema.safeParse({ ...valid, website: "" }).success).toBe(true);
  });
});

describe("createQuoteSchema", () => {
  const schema = createQuoteSchema(["a", "b"]);

  it("accepts a known slug", () => {
    expect(schema.safeParse({ ...valid, service: "a" }).success).toBe(true);
    expect(schema.safeParse({ ...valid, service: "b" }).success).toBe(true);
  });

  it("accepts 'other'", () => {
    expect(schema.safeParse({ ...valid, service: "other" }).success).toBe(true);
  });

  it("rejects an unknown slug and an empty service", () => {
    expect(schema.safeParse({ ...valid, service: "nope" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, service: "" }).success).toBe(false);
  });

  it("still enforces the other field rules", () => {
    expect(schema.safeParse({ ...valid, service: "a", email: "ada@" }).success).toBe(false);
  });
});
