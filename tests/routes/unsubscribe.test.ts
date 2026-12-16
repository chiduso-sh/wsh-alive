import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Mock Resend so no contact is ever touched; use real tokens so the route's
// signature check is exercised end to end.
const h = vi.hoisted(() => ({ unsubscribe: vi.fn() }));
vi.mock("@/lib/newsletter/resend", () => ({
  NewsletterError: class NewsletterError extends Error {},
  unsubscribe: h.unsubscribe,
}));

import { GET, POST } from "@/app/api/unsubscribe/route";
import { createToken } from "@/lib/newsletter/token";

const ONE_CLICK = "List-Unsubscribe=One-Click";

beforeEach(() => {
  process.env.NEWSLETTER_SECRET = "x".repeat(32);
  h.unsubscribe.mockReset().mockResolvedValue(undefined);
});
afterEach(() => delete process.env.NEWSLETTER_SECRET);

function req(token: string | null, body = "") {
  const url = token === null ? "http://localhost/api/unsubscribe" : `http://localhost/api/unsubscribe?token=${encodeURIComponent(token)}`;
  return new NextRequest(url, { method: "POST", body });
}

describe("GET /api/unsubscribe", () => {
  it("redirects to the confirmation page carrying the token", () => {
    const res = GET(new NextRequest("http://localhost/api/unsubscribe?token=abc"));
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toContain("/unsubscribe?token=abc");
  });
});

describe("POST /api/unsubscribe", () => {
  it("one-click with a valid token unsubscribes and returns 200", async () => {
    const token = createToken("unsubscribe", "a@b.co");
    const res = await POST(req(token, ONE_CLICK));
    expect(res.status).toBe(200);
    expect(h.unsubscribe).toHaveBeenCalledWith("a@b.co");
  });

  it("one-click with an invalid token returns 400 and does not unsubscribe", async () => {
    const res = await POST(req("forged.token", ONE_CLICK));
    expect(res.status).toBe(400);
    expect(h.unsubscribe).not.toHaveBeenCalled();
  });

  it("rejects a confirm token used for unsubscribe", async () => {
    const res = await POST(req(createToken("confirm", "a@b.co"), ONE_CLICK));
    expect(res.status).toBe(400);
    expect(h.unsubscribe).not.toHaveBeenCalled();
  });

  it("page flow with an invalid token redirects to status=invalid", async () => {
    const res = await POST(req("forged"));
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toContain("status=invalid");
  });

  it("page flow with a valid token redirects to status=done", async () => {
    const res = await POST(req(createToken("unsubscribe", "a@b.co")));
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toContain("status=done");
  });

  it("returns 502 one-click / status=error page when Resend fails", async () => {
    h.unsubscribe.mockRejectedValue(new Error("resend down"));
    const token = createToken("unsubscribe", "a@b.co");
    expect((await POST(req(token, ONE_CLICK))).status).toBe(502);
    const page = await POST(req(token));
    expect(page.headers.get("location")).toContain("status=error");
  });
});
