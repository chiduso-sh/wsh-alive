import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// token.ts reads NEWSLETTER_SECRET lazily (per call), so setting it here is
// enough. It must be 32+ characters.
const SECRET = "x".repeat(32);

async function load() {
  return import("@/lib/newsletter/token");
}

describe("token sign/verify", () => {
  beforeEach(() => {
    process.env.NEWSLETTER_SECRET = SECRET;
  });
  afterEach(() => {
    vi.useRealTimers();
    delete process.env.NEWSLETTER_SECRET;
  });

  it("round-trips a confirm token with name", async () => {
    const { createToken, verifyToken } = await load();
    const token = createToken("confirm", "a@b.co", { name: "Ada" });
    expect(verifyToken(token, "confirm")).toEqual({ email: "a@b.co", name: "Ada" });
  });

  it("round-trips an unsubscribe token without name", async () => {
    const { createToken, verifyToken } = await load();
    const token = createToken("unsubscribe", "a@b.co");
    expect(verifyToken(token, "unsubscribe")).toEqual({ email: "a@b.co", name: undefined });
  });

  it("rejects a token used for the wrong purpose", async () => {
    const { createToken, verifyToken } = await load();
    const token = createToken("confirm", "a@b.co");
    expect(verifyToken(token, "unsubscribe")).toBeNull();
  });

  it("rejects a tampered signature", async () => {
    const { createToken, verifyToken } = await load();
    const token = createToken("confirm", "a@b.co");
    const [data] = token.split(".");
    expect(verifyToken(`${data}.deadbeef`, "confirm")).toBeNull();
  });

  it("rejects a tampered payload (signature no longer matches)", async () => {
    const { createToken, verifyToken } = await load();
    const token = createToken("confirm", "a@b.co");
    const [, signature] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ p: "confirm", e: "attacker@evil.co" })).toString("base64url");
    expect(verifyToken(`${forged}.${signature}`, "confirm")).toBeNull();
  });

  it("rejects a token signed with a different secret", async () => {
    const { createToken } = await load();
    const token = createToken("confirm", "a@b.co");
    vi.resetModules();
    process.env.NEWSLETTER_SECRET = "y".repeat(32);
    const { verifyToken } = await import("@/lib/newsletter/token");
    expect(verifyToken(token, "confirm")).toBeNull();
  });

  it("rejects an expired token", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    const { createToken, verifyToken } = await load();
    const token = createToken("confirm", "a@b.co", { ttlMs: 1000 });
    expect(verifyToken(token, "confirm")).not.toBeNull();
    vi.setSystemTime(new Date("2026-01-01T00:00:02Z"));
    expect(verifyToken(token, "confirm")).toBeNull();
  });

  it("rejects null, empty, malformed and oversized tokens", async () => {
    const { verifyToken } = await load();
    expect(verifyToken(null, "confirm")).toBeNull();
    expect(verifyToken(undefined, "confirm")).toBeNull();
    expect(verifyToken("", "confirm")).toBeNull();
    expect(verifyToken("nodot", "confirm")).toBeNull();
    expect(verifyToken("a.b.c", "confirm")).toBeNull();
    expect(verifyToken("x".repeat(1025), "confirm")).toBeNull();
  });

  it("throws if the secret is missing or too short", async () => {
    vi.resetModules();
    delete process.env.NEWSLETTER_SECRET;
    const { createToken } = await import("@/lib/newsletter/token");
    expect(() => createToken("confirm", "a@b.co")).toThrow(/NEWSLETTER_SECRET/);
    process.env.NEWSLETTER_SECRET = "tooshort";
    expect(() => createToken("confirm", "a@b.co")).toThrow(/NEWSLETTER_SECRET/);
  });
});
