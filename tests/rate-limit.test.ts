import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// A single shared mock for the Upstash limiter's `limit()`, so each test can
// decide what Redis "says". vi.hoisted makes it available inside vi.mock.
const h = vi.hoisted(() => ({ limit: vi.fn() }));

vi.mock("@upstash/redis", () => ({
  Redis: class {
    constructor() {}
  },
}));

vi.mock("@upstash/ratelimit", () => ({
  Ratelimit: class {
    static fixedWindow() {
      return {};
    }
    limit(key: string) {
      return h.limit(key);
    }
  },
}));

const REDIS_ENV = ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "KV_REST_API_URL", "KV_REST_API_TOKEN"];
function clearRedisEnv() {
  for (const k of REDIS_ENV) delete process.env[k];
}
function setRedisEnv() {
  process.env.UPSTASH_REDIS_REST_URL = "https://redis.example";
  process.env.UPSTASH_REDIS_REST_TOKEN = "token";
}

async function load() {
  vi.resetModules();
  return import("@/lib/rate-limit");
}

afterEach(() => {
  vi.useRealTimers();
  clearRedisEnv();
});

// Without Redis credentials each instance counts in its own memory.
describe("memory fallback (no Redis configured)", () => {
  beforeEach(clearRedisEnv);

  it("allows up to the limit, then blocks", async () => {
    const { rateLimit } = await load();
    expect(await rateLimit("k", 2, 1000)).toBe(true);
    expect(await rateLimit("k", 2, 1000)).toBe(true);
    expect(await rateLimit("k", 2, 1000)).toBe(false);
  });

  it("counts keys independently", async () => {
    const { rateLimit } = await load();
    expect(await rateLimit("a", 1, 1000)).toBe(true);
    expect(await rateLimit("a", 1, 1000)).toBe(false);
    expect(await rateLimit("b", 1, 1000)).toBe(true);
  });

  it("resets after the window passes", async () => {
    vi.useFakeTimers();
    const { rateLimit } = await load();
    expect(await rateLimit("k", 1, 1000)).toBe(true);
    expect(await rateLimit("k", 1, 1000)).toBe(false);
    vi.advanceTimersByTime(1001);
    expect(await rateLimit("k", 1, 1000)).toBe(true);
  });
});

describe("Redis path", () => {
  beforeEach(() => {
    clearRedisEnv();
    setRedisEnv();
    h.limit.mockReset();
  });

  it("hashes the key before it reaches Redis", async () => {
    h.limit.mockResolvedValue({ success: true });
    const { rateLimit } = await load();
    await rateLimit("subscribe:email:someone@example.com", 5, 1000);
    const passed = h.limit.mock.calls[0][0] as string;
    expect(passed).not.toBe("subscribe:email:someone@example.com");
    expect(passed).not.toContain("someone@example.com");
    expect(passed).toMatch(/^[A-Za-z0-9_-]{32}$/);
  });

  it("allows when both Redis and memory allow", async () => {
    h.limit.mockResolvedValue({ success: true });
    const { rateLimit } = await load();
    expect(await rateLimit("k", 5, 1000)).toBe(true);
  });

  it("blocks when Redis denies even though memory allows", async () => {
    h.limit.mockResolvedValue({ success: false });
    const { rateLimit } = await load();
    expect(await rateLimit("k", 5, 1000)).toBe(false);
  });

  // Regression for 2026-12-16: when some Redis calls time out, counts used to
  // split between Redis and memory so nothing was blocked. Now every request is
  // counted in memory too, and a request is blocked if either count says so.
  it("blocks when memory exceeds the limit even if Redis keeps allowing", async () => {
    h.limit.mockResolvedValue({ success: true });
    const { rateLimit } = await load();
    expect(await rateLimit("k", 2, 1000)).toBe(true);
    expect(await rateLimit("k", 2, 1000)).toBe(true);
    expect(await rateLimit("k", 2, 1000)).toBe(false);
  });

  it("falls back to memory on a Redis timeout reason", async () => {
    h.limit.mockResolvedValue({ success: true, reason: "timeout" });
    const { rateLimit } = await load();
    expect(await rateLimit("k", 1, 1000)).toBe(true);
    expect(await rateLimit("k", 1, 1000)).toBe(false); // memory now limits
  });

  it("falls back to memory when the Redis call throws", async () => {
    h.limit.mockRejectedValue(new Error("boom"));
    const { rateLimit } = await load();
    expect(await rateLimit("k", 1, 1000)).toBe(true);
    expect(await rateLimit("k", 1, 1000)).toBe(false);
  });
});
