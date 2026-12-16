# 0004: A test suite and a CI gate

**PR:** [#15](https://github.com/chiduso-sh/wsh-alive/pull/15)

## The problem

The project had no tests and no continuous integration. The only automated check was Vercel's own build on each push. That left the parts most worth protecting — the signed newsletter tokens, the input validation, the rate limiter — with nothing watching them. A refactor could quietly break token verification or let a bad post slip through, and we'd find out in production. This is backlog item #1.

## What changes for you

- `npm test` runs the suite (64 tests, ~3 s) with [Vitest](https://vitest.dev). `npm run test:watch` re-runs on save.
- `npm run typecheck` runs `tsc --noEmit` on its own.
- Every pull request to `main` now runs a GitHub Actions workflow: **lint → test → build → type check → audit**. A red check means the PR isn't ready.
- No new behaviour on the site. This PR is tooling and one tiny, test-only seam (see below).

## Decisions and why

- **Vitest, not Jest.** It runs TypeScript and ESM with no Babel step, which this codebase (AI SDK, zod, `server-only`) needs. Think of it as the Vite-native equivalent of Jest: the same `describe`/`it`/`expect`, far less config.
- **Two aliases in `vitest.config.ts`.** `@/` mirrors the `tsconfig` path alias, and `server-only` points at an empty stub — many `lib/` files import it to blow up outside a React Server environment, which the test runner isn't.
- **Mock the outside world, never call it.** The route and pipeline tests mock Resend and the Gemini model, so the suite never sends an email or spends quota. Each test sets its own fake `NEWSLETTER_SECRET` / API key, so CI needs no secrets and `.env.local` stays out of it.
- **One test-only seam.** `getAllPosts`/`getPostBySlug` gained an optional `dir` argument (defaulting to the real posts folder) so tests can point them at a temp directory of deliberately broken posts. Callers are unchanged.
- **The audit gate scopes to production dependencies** (`npm audit --omit=dev --audit-level=high`). Adding Vitest pulls in a `tinypool` advisory that lives in the test runner's worker pool and can never reach the deployed app; fixing it needs Vitest 5, which wants a newer `@types/node` than the project's Node 20 baseline. Gating on dev-tool advisories would block PRs for no real risk. `npm audit fix` did clear the real one — the `cross-spawn` advisory via `@ai-sdk/react` — so production is now clean (0 vulnerabilities).

## How it works

Tests live in `tests/`, outside `app/` so Next never mistakes them for routes. The CI job builds **before** the type check on purpose: `next build` regenerates `.next/types`, and running `tsc` against stale generated types is a known false-failure (noted in `CLAUDE.md`).

The analogy: it's like adding a pre-commit gate to a React app — ESLint, a `tsc` pass, the component tests — except it runs on the server in Actions instead of your machine, and the same four scripts run locally so there are no surprises.

## Tests

What the suite covers:

- **`token.ts`:** sign/verify round trip, wrong purpose, tampered signature, tampered payload, wrong secret, expiry (fake timers), oversized/malformed tokens, and the missing-secret throw.
- **`validate.ts`:** name cleaning (control chars and `<>` stripped), length limits, and a batch of malformed emails.
- **`emails.ts`:** a `<script>` name is HTML-escaped in both templates; URLs in `href`s are escaped too.
- **`posts.ts`:** the slug guard rejects traversal, backslashes, dots, encoding and uppercase; bad frontmatter throws naming the file and field; an unquoted YAML date stays a string; filter and sort order.
- **`rate-limit.ts`:** memory path (blocks at limit+1, keys independent, window reset), keys hashed before Redis, and the **2026-12-16 regression** — it blocks when the in-memory count is exceeded even while Redis keeps allowing, plus fallback on timeout and on throw.
- **Route handlers** (`subscribe`, `unsubscribe`, `chat`): body-size limits, invalid JSON → 400, the honeypot → 202 with nothing sent, 429 when rate limited, one-click unsubscribe (RFC 8058), and the chat route's pre-model guards (missing key → 503, system-message injection rejected, over-long text rejected).

`npm run lint`, `npm run typecheck`, `npm test` and `npm run build` all pass locally.

## Not in this PR

- **Playwright end-to-end tests.** Scoped out; they belong in their own PR.
- **Streaming assertions for the chat route.** The tests stop at the guards; exercising the live Gemini stream is E2E territory.
- **Clearing the `tinypool` dev advisory**, which needs a Vitest 5 upgrade and a Node types bump.
