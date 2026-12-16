import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Mock the subscription pipeline: these tests cover the route's own guards
// (size, JSON shape, honeypot) and that it forwards to requestSubscription.
// No real email is ever sent.
const h = vi.hoisted(() => ({ requestSubscription: vi.fn() }));
vi.mock("@/lib/newsletter/subscribe", () => ({
  PENDING_MESSAGE: "pending-message",
  requestSubscription: h.requestSubscription,
}));

import { POST } from "@/app/api/subscribe/route";

function post(body: string) {
  const req = new NextRequest("http://localhost/api/subscribe", {
    method: "POST",
    headers: { "x-forwarded-for": "1.2.3.4" },
    body,
  });
  return POST(req);
}

describe("POST /api/subscribe", () => {
  beforeEach(() => h.requestSubscription.mockReset());

  it("rejects an over-large body with 413 and does not process it", async () => {
    const res = await post("x".repeat(2 * 1024 + 1));
    expect(res.status).toBe(413);
    expect(h.requestSubscription).not.toHaveBeenCalled();
  });

  it("rejects invalid JSON with 400", async () => {
    const res = await post("{not json");
    expect(res.status).toBe(400);
    expect(h.requestSubscription).not.toHaveBeenCalled();
  });

  it("rejects non-object JSON with 400", async () => {
    expect((await post("null")).status).toBe(400);
    expect((await post("123")).status).toBe(400);
    expect(h.requestSubscription).not.toHaveBeenCalled();
  });

  it("answers the honeypot with 202 and never processes it", async () => {
    const res = await post(JSON.stringify({ name: "Bot", email: "b@b.co", company: "ACME" }));
    expect(res.status).toBe(202);
    await expect(res.json()).resolves.toMatchObject({ status: "pending" });
    expect(h.requestSubscription).not.toHaveBeenCalled();
  });

  it("forwards a valid request and returns 202 on success", async () => {
    h.requestSubscription.mockResolvedValue({ ok: true, message: "pending-message" });
    const res = await post(JSON.stringify({ name: "Ada", email: "a@b.co" }));
    expect(res.status).toBe(202);
    expect(h.requestSubscription).toHaveBeenCalledWith({ name: "Ada", email: "a@b.co" }, "1.2.3.4");
  });

  it("maps a failed result to its status and error", async () => {
    h.requestSubscription.mockResolvedValue({ ok: false, error: "Too many attempts.", status: 429 });
    const res = await post(JSON.stringify({ name: "Ada", email: "a@b.co" }));
    expect(res.status).toBe(429);
    await expect(res.json()).resolves.toEqual({ error: "Too many attempts." });
  });
});
