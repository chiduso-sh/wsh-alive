# 0003: Rate limits that hold across serverless instances

**PR:** [#14](https://github.com/chiduso-sh/wsh-alive/pull/14)

## The problem

The chat assistant and the newsletter signup are rate limited: 20 chat messages per IP per 10 minutes, 5 signups per IP per 10 minutes, and 3 confirmation emails per address per hour. The counts lived in a `Map` in server memory.

On Vercel, each serverless instance has its own memory, and instances come and go. A visitor whose requests land on three instances gets three times the limit, and a cold start resets the count to zero. That matters most for the Gemini free-tier quota and for stopping someone from flooding an inbox with confirmation emails.

## What changes for you

- Once Upstash Redis is connected, every instance shares one count, so the limits mean what they say.
- **You need to create the database.** In Vercel, open the project → Storage (Marketplace) → Upstash for Redis, and connect it. That sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`, which the code reads. Using upstash.com directly works too, with `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. The free tier covers this site easily.
- **Until then, nothing changes:** without those variables the site uses the old in-memory limiter.
- `/privacy` now names Upstash and explains that counters are stored under a hash, not the raw address.

## Decisions and why

- **`@upstash/ratelimit` with fixed windows.** It's the standard library for this on Vercel, speaks to Redis over HTTPS (no persistent connections, which serverless functions can't keep), and fixed windows match the old behaviour exactly.
- **Hash the keys.** Redis is a third-party service, so it gets a SHA-256 of `chat:ip:1.2.3.4` instead of the IP or email itself.
- **Fall back, don't fail open.** If Redis is down or answers slowly (over 1 second), the request is checked against the in-memory limiter instead. The library's default lets every request through on a timeout, and the Redis client's default retries for seconds. I cut retries to one quick attempt.
- **Always count in memory too.** The first version only counted in memory when Redis missed. Testing against your real database showed the flaw: with Redis answering in about 1 second, some requests were counted in Redis and some in memory, neither reached the limit, and all 22 test chat messages got through. Now every request is counted in memory as well, and a request is blocked if either count says so. Memory only ever sees part of the traffic, so it never blocks someone Redis would allow.
- **Log once a minute** during an outage, so a Redis problem shows up without flooding the logs.

## How it works

`rateLimit(key, limit, windowMs)` keeps the same arguments but is now `async`, so the three callers `await` it. Think of it like swapping `useState` for a shared store such as Zustand or a server cache: the component asks the same question ("is this allowed?"), but the answer now comes from one place every instance can see, instead of each instance's own memory.

## Tests

Against the production build:

- **No Redis:** the 21st chat request from one IP and the 6th signup returned `429`; a different IP was unaffected. The test requests had invalid bodies, so no Gemini call or email was made.
- **Redis unreachable** (a closed port): falls back in about 80 ms, still blocks the 6th signup, logs `[rate-limit] redis TypeError, using memory` once.
- **Redis hanging** (a server that never replies): falls back after 1 s, still blocks the 6th signup, logs `redis timeout`.
- **Your real Upstash database** (us-east-1, called from your machine, where each call takes 0.3 to 5 s):
  - With the 1 s timeout, the 21st chat request returned `429` even though most Redis calls timed out.
  - Redis still recorded every request, including the ones that timed out (22 chat, 3 signup).
  - Keys are stored as hashes (`wsh:rl:<hash>:<window>`), never the raw IP.
  - With the timeout raised to 5 s for one test only, I sent 3 signups, restarted the server to wipe its memory, and sent 3 more. The 6th was blocked by Redis's count alone, and the 7th was blocked in 10 ms by the library's local cache of blocked keys. That proves the count is shared across instances. The timeout went back to 1 s afterwards.
- `eslint`, `tsc` and `npm run build` pass.

On Vercel the functions run in the same region as the database, so calls should take milliseconds and the timeout should rarely fire.

## Not in this PR

- The `cross-spawn` advisory `npm audit` reports. It comes through `@ai-sdk/react` and `eslint`, not this change, and is now on the backlog in `CLAUDE.md`.
- Automated tests and CI.
