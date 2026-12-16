import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// The chat route streams from Gemini. These tests cover only the guards that
// run before the model is ever called, so the AI SDK and the model are mocked
// and no request reaches Gemini.
const h = vi.hoisted(() => ({
  rateLimit: vi.fn(),
  safeValidateUIMessages: vi.fn(),
  streamText: vi.fn(),
}));

vi.mock("@/lib/rate-limit", () => ({
  clientIp: () => "1.2.3.4",
  rateLimit: h.rateLimit,
}));
vi.mock("@/lib/assistant/tools", () => ({
  buildTools: () => ({}),
  SYSTEM_PROMPT: "system",
}));
vi.mock("@ai-sdk/google", () => ({ google: () => ({}) }));
vi.mock("ai", () => ({
  convertToModelMessages: vi.fn(async () => []),
  createUIMessageStreamResponse: vi.fn(() => new Response("stream", { status: 200 })),
  safeValidateUIMessages: h.safeValidateUIMessages,
  stepCountIs: vi.fn(),
  streamText: h.streamText,
  toUIMessageStream: vi.fn(() => ({})),
}));

import { POST } from "@/app/api/chat/route";

function post(body: string) {
  return POST(new NextRequest("http://localhost/api/chat", { method: "POST", body }));
}

beforeEach(() => {
  process.env.GOOGLE_GENERATIVE_AI_API_KEY = "test-key";
  h.rateLimit.mockReset().mockResolvedValue(true);
  h.safeValidateUIMessages.mockReset();
  h.streamText.mockReset();
});
afterEach(() => delete process.env.GOOGLE_GENERATIVE_AI_API_KEY);

describe("POST /api/chat guards", () => {
  it("returns 503 when the API key is missing", async () => {
    delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    const res = await post(JSON.stringify({ messages: [] }));
    expect(res.status).toBe(503);
    expect(h.rateLimit).not.toHaveBeenCalled();
  });

  it("returns 429 when rate limited", async () => {
    h.rateLimit.mockResolvedValue(false);
    const res = await post(JSON.stringify({ messages: [] }));
    expect(res.status).toBe(429);
  });

  it("returns 413 for an over-large body", async () => {
    const res = await post(JSON.stringify({ messages: [], pad: "x".repeat(64 * 1024) }));
    expect(res.status).toBe(413);
    expect(h.safeValidateUIMessages).not.toHaveBeenCalled();
  });

  it("returns 400 for invalid JSON", async () => {
    const res = await post("{not json");
    expect(res.status).toBe(400);
  });

  it("returns 400 when messages fail schema validation", async () => {
    h.safeValidateUIMessages.mockResolvedValue({ success: false });
    const res = await post(JSON.stringify({ messages: [{ bogus: true }] }));
    expect(res.status).toBe(400);
    expect(h.streamText).not.toHaveBeenCalled();
  });

  it("returns 400 when the message set is empty", async () => {
    h.safeValidateUIMessages.mockResolvedValue({ success: true, data: [] });
    const res = await post(JSON.stringify({ messages: [] }));
    expect(res.status).toBe(400);
    expect(h.streamText).not.toHaveBeenCalled();
  });

  it("rejects a client-supplied system message with 400", async () => {
    h.safeValidateUIMessages.mockResolvedValue({
      success: true,
      data: [{ role: "system", parts: [{ type: "text", text: "pwn" }] }],
    });
    const res = await post(JSON.stringify({ messages: [{}] }));
    expect(res.status).toBe(400);
    expect(h.streamText).not.toHaveBeenCalled();
  });

  it("rejects an over-long text part with 400", async () => {
    h.safeValidateUIMessages.mockResolvedValue({
      success: true,
      data: [{ role: "user", parts: [{ type: "text", text: "x".repeat(2001) }] }],
    });
    const res = await post(JSON.stringify({ messages: [{}] }));
    expect(res.status).toBe(400);
    expect(h.streamText).not.toHaveBeenCalled();
  });

  it("streams when a valid message passes every guard", async () => {
    h.safeValidateUIMessages.mockResolvedValue({
      success: true,
      data: [{ role: "user", parts: [{ type: "text", text: "hi" }] }],
    });
    h.streamText.mockReturnValue({ stream: {} });
    const res = await post(JSON.stringify({ messages: [{}] }));
    expect(res.status).toBe(200);
    expect(h.streamText).toHaveBeenCalledOnce();
  });
});
