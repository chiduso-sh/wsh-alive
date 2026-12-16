import { describe, expect, it } from "vitest";
import { MAX_NAME_LENGTH, normalizeEmail, validateSubscriber } from "@/lib/newsletter/validate";

describe("normalizeEmail", () => {
  it("trims and lowercases", () => {
    expect(normalizeEmail("  Me@Example.COM ")).toBe("me@example.com");
  });
});

describe("validateSubscriber", () => {
  it("accepts and cleans a valid subscriber", () => {
    expect(validateSubscriber({ name: "  Ada   Lovelace ", email: "Ada@Example.com" })).toEqual({
      name: "Ada Lovelace",
      email: "ada@example.com",
    });
  });

  it("requires name and email to be strings", () => {
    expect(validateSubscriber({ name: 1, email: "a@b.co" })).toBe("Name and email are required.");
    expect(validateSubscriber({ email: "a@b.co" })).toBe("Name and email are required.");
    expect(validateSubscriber({ name: "Ada" })).toBe("Name and email are required.");
  });

  it("rejects an empty name after cleaning", () => {
    expect(validateSubscriber({ name: "   ", email: "a@b.co" })).toBe("Please tell us your name.");
    // Control characters and angle brackets are stripped, leaving nothing.
    expect(validateSubscriber({ name: "<>", email: "a@b.co" })).toBe("Please tell us your name.");
  });

  it("strips control characters and angle brackets from the name", () => {
    const result = validateSubscriber({ name: "Ada\u0000<b>Lovelace", email: "a@b.co" });
    expect(result).toEqual({ name: "AdabLovelace", email: "a@b.co" });
  });

  it("rejects an over-long name", () => {
    const long = "a".repeat(MAX_NAME_LENGTH + 1);
    expect(validateSubscriber({ name: long, email: "a@b.co" })).toBe(
      `Please keep your name under ${MAX_NAME_LENGTH} characters.`,
    );
  });

  it("rejects malformed emails", () => {
    for (const email of ["notanemail", "a@b", "a@b.c", "a b@c.co", "a@@b.co", "<a>@b.co"]) {
      expect(validateSubscriber({ name: "Ada", email })).toBe("That email address doesn't look right.");
    }
  });

  it("rejects an over-long email", () => {
    const email = "a".repeat(250) + "@b.co";
    expect(validateSubscriber({ name: "Ada", email })).toBe("That email address doesn't look right.");
  });
});
