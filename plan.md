# WSH Alive — plan & timeline

Where the project is and what's next. The committed history of *why* each change happened lives in [`docs/articles/`](docs/articles/README.md) (one explainer per PR); this file is just the forward-looking roadmap.

_Last updated: 2026-12-22_

## Shipped
- [x] Gemini chat assistant (Vercel AI SDK) replacing EngageAI
- [x] Resend double opt-in newsletter (confirm + welcome + one-click unsubscribe)
- [x] Blog: posts from `content/posts/*.md`, zod-validated frontmatter, hardened slugs
- [x] Single category list (`lib/categories.ts`); sitemap/robots from `siteUrl()`
- [x] Privacy + contact pages
- [x] Upstash Redis rate limiting (shared across instances, memory fallback) — PR #14
- [x] Vitest suite (64 tests) + GitHub Actions CI — PR #15
- [x] Removed dead code (`lib/posts-client.ts`, `/api/posts`) — PR #16
- [x] Self-hosted fonts via `next/font` (no Google Fonts request) — PR #17

## Next up (needs your input or content)
- [ ] **Resend verified sending domain** — until then mail only reaches the account owner. *Owner-side: verify a domain in Resend, set `RESEND_FROM`.*
- [ ] **Footer Instagram link** — currently a bare `instagram.com` placeholder. *Needs the real profile URL from you.*
- [ ] **More posts, with cover images** — *needs content/direction.*

## Owner-side / blocked (Claude can't do these)
- [ ] Create + connect Upstash Redis in Vercel (Marketplace → Upstash), so production rate limits are shared.
- [ ] Revoke the old leaked EngageAI key; delete any `ENGAGEAI_*` / `NEXT_PUBLIC_ENGAGEAI_KEY` vars in Vercel.
- [ ] Request an is-a.dev subdomain (they reject AI-generated requests).

## Someday / nice-to-have
- [ ] Playwright end-to-end tests (subscribe flow, nav) — scoped out of the unit/CI work.
- [ ] Upgrade Vitest to v5 once the Node/`@types/node` baseline moves past 20.

## Housekeeping
- Every PR ships a `docs/articles/NNNN-slug.md` explainer with an index row, linked from the PR description.
- Branch + PR per change; never commit to `main`. Merging is the owner's call.
