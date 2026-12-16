import "server-only";
import { createHash } from "crypto";
import type { NextRequest } from "next/server";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Fixed-window rate limits shared by every serverless instance through Upstash
// Redis. Without Redis credentials (local dev, or before Redis is set up) each
// instance counts in its own memory instead, which only slows down a single
// client hammering one instance.
//
// Keys are hashed before they leave the server, so Redis never holds a raw IP
// or email address.

const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
// One quick retry: the default backs off for seconds, and the visitor would be waiting on it.
const redis = url && token ? new Redis({ url, token, retry: { retries: 1, backoff: () => 50 }, enableTelemetry: false }) : null;

// One Ratelimit per (limit, window) pair; keys carry their own scope prefix.
const limiters = new Map<string, Ratelimit>();

function limiter(client: Redis, limit: number, windowMs: number) {
  const id = `${limit}/${windowMs}`;
  let rl = limiters.get(id);
  if (!rl) {
    rl = new Ratelimit({
      redis: client,
      limiter: Ratelimit.fixedWindow(limit, `${windowMs} ms`),
      prefix: "wsh:rl",
      // A slow Redis shouldn't hold up the visitor; rateLimit() falls back to memory after this.
      timeout: 1000,
      analytics: false,
    });
    limiters.set(id, rl);
  }
  return rl;
}

function hashKey(key: string) {
  return createHash("sha256").update(key).digest("base64url").slice(0, 32);
}

export function clientIp(req: NextRequest) {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
}

// Returns true if the request is allowed. `key` names the scope and subject,
// e.g. `chat:ip:${ip}`.
export async function rateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  // Every request is also counted in memory, so when Redis is slow or down the
  // fallback sees all of this instance's traffic, not only the requests that
  // happened to miss Redis. A request is blocked if either count says so.
  const local = memoryRateLimit(key, limit, windowMs);
  if (!redis) return local;
  try {
    const { success, reason } = await limiter(redis, limit, windowMs).limit(hashKey(key));
    // On timeout the library allows the request; keep limiting per instance instead.
    if (reason === "timeout") return fallback("timeout", local);
    return success && local;
  } catch (err) {
    return fallback(err instanceof Error ? err.name : "error", local);
  }
}

// Logged once a minute per instance so an outage doesn't flood the logs.
let lastFallbackLog = 0;

function fallback(why: string, local: boolean) {
  if (Date.now() - lastFallbackLog > 60_000) {
    lastFallbackLog = Date.now();
    console.error(`[rate-limit] redis ${why}, using memory`);
  }
  return local;
}

const windows = new Map<string, { count: number; resetAt: number }>();
const MAX_KEYS = 10_000;

function memoryRateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const entry = windows.get(key);
  if (!entry || now > entry.resetAt) {
    if (windows.size >= MAX_KEYS) {
      for (const [k, v] of windows) if (now > v.resetAt) windows.delete(k);
      if (windows.size >= MAX_KEYS) windows.clear();
    }
    windows.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}
