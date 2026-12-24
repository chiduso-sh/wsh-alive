# CLAUDE.md: WSH Alive

Instructions for Claude Code in this repo. The [README](README.md) covers what the project is, setup, env vars and the article format. This file holds what an agent needs on top of that.

## What this is
A fitness and wellness blog (Next.js) with a Gemini-powered chat assistant and a Resend double opt-in newsletter. A portfolio piece by Arinze Chiduso David. Live at https://wsh-alive.vercel.app, deployed by Vercel from `main`.

## Commands
```
npm install
npm run dev     # next dev --webpack. Keep --webpack (Turbopack broke a route before).
npm run build   # run before every push: Vercel builds each one
npm run lint
```
Invalid flags: `--turbopack=false`, `--no-turbopack`.

To check UI changes in the browser preview: `npm run build`, then start the `wsh-alive-prod` config in `.claude/launch.json` (`next start` on port 3123). Restart it after each rebuild.

## Workflow
- One branch and PR per feature or fix, one focused commit per change. Never commit to `main`. Stack dependent PRs; before merging a stacked PR, retarget it to `main` (`gh pr edit N --base main`) or it merges into the parent branch.
- Merging is the owner's call unless they say "merge".
- Every PR ships an explainer in `docs/articles/NNNN-slug.md`, with a row in `docs/articles/README.md`, linked from the PR description.
- Files use CRLF line endings, so `sed` matches can fail. Prefer the Edit tool.

## Architecture
- **Posts:** `content/posts/*.md`, read by `lib/posts.ts` (server-only, fs + gray-matter). Slugs must match `^[a-z0-9]+(-[a-z0-9]+)*$`; frontmatter is validated with zod and a bad post fails the build. Optional `art` picks the cover motif (`lib/art.ts`, default per category) and `pullQuote` feeds the homepage quote band. `/blog/[slug]` and `/[category]` are static with `dynamicParams = false`.
- **Categories:** `lib/categories.ts` is the single list (slugs, labels, line-icon names). Everything else imports from it, including the assistant's tool schema via `lib/assistant/catalog.ts`.
- **Assistant:** `app/api/chat/route.ts` streams from Gemini via Vercel AI SDK v7 (`ai`, `@ai-sdk/google`, `@ai-sdk/react`). Tools live in `lib/assistant/tools.ts`: `get_posts`, `navigate_to`, `subscribe_user` (needs the visitor's approval in the chat). The client is `components/AssistantChat.tsx` (the launcher, on every page), which loads `components/ChatPanel.tsx` (the AI SDK and the panel) on first open; keep SDK imports out of the launcher. History is kept in `sessionStorage` only.
- **Newsletter:** `lib/newsletter/`. Double opt-in with stateless HMAC-signed tokens (`token.ts`, needs `NEWSLETTER_SECRET`), so there is no database. Contacts live in Resend. Routes: `/api/subscribe`, `/api/subscribe/confirm`, `/api/unsubscribe` (one-click, `List-Unsubscribe` headers).
- **Site origin:** `lib/site.ts` `siteUrl()` (`SITE_URL`, then `VERCEL_PROJECT_PRODUCTION_URL`, then `http://localhost:3000`) is used by email links, the sitemap and robots.txt. Never derive it from the request's Host header.
- **Rate limiting:** `lib/rate-limit.ts`, async `rateLimit(key, limit, windowMs)`. Fixed windows in Upstash Redis (`UPSTASH_REDIS_REST_*` or Vercel's `KV_REST_API_*`), keys SHA-256 hashed so Redis never holds a raw IP or email. Falls back to per-instance memory when Redis isn't configured or errors; a Redis call over 1 s lets the request through.

## Gotchas
- **Gemini:** the default model is `gemini-flash-lite-latest`. Flash took 6 to 10 s per step and hit the free-tier quota. `thinkingLevel: "minimal"` returns a 400. The free tier may use prompts for training, which `/privacy` discloses.
- **Resend demo mode:** with no verified domain, mail comes from `onboarding@resend.dev` and only reaches the Resend account owner's address. A real subscribe test emails the owner.
- **Logging:** log failure reasons only, never names, emails or chat content. The chat route's `logError` exists because the SDK's default logging prints the request body.
- **CSS:** fonts are self-hosted via `next/font/google` in `app/layout.tsx`, exposed as `--font-fraunces` / `--font-inter` and referenced in `app/globals.css`; there is no Google Fonts `@import`. `.prose` styles are hand-written because `@tailwindcss/typography` broke the build.
- **MDX:** `next-mdx-remote` must be v6 or later; v5 fails Vercel's security check.
- **Env vars:** never print their values. All are server-only; never add `NEXT_PUBLIC_`.

## Conventions
- Server components by default. Add `"use client"` only for interactivity (state, effects, event handlers).
- Use Tailwind utilities and the theme tokens. Don't hard-code hex in components (email templates are the exception, since mail clients ignore stylesheets).
- Tokens live in the `@theme` block of `app/globals.css` (spec: `docs/design/WSH-Alive-design-handoff.md`, mockups in `docs/design/reference/`). Main ones: forest `#1C2A22`, moss `#2E4A3A`, paper `#F4F0E8`, sage-soft `#DDE4D3`, sprout `#D4E08A` (accent, on dark only), clay `#9A4F2C` (on light only), body `#4A564F`, muted `#5B6660`, line `#CFC8BA`. Fonts: Fraunces (serif), Inter (sans). Layout classes `.wrap`, `.sec`, `.g2/.g3/.g4`; breakpoints md 768, lg 1024, xl 1600. Tone: calm, editorial. No emoji in the UI.
- The header's tone comes from the route (`DARK_ROUTES` in `components/SiteHeader.tsx`); a page whose first band is forest must be listed there. A client state that changes the first band (the /subscribe "Check your inbox" state) overrides it with `setHeaderTone` from `lib/header-tone.ts`.
- Validate untrusted input server-side and share validators with the client where possible (`lib/newsletter/validate.ts`).

## Backlog
1. A verified sending domain for Resend, so real subscribers get mail.
2. The footer's Instagram link points to bare instagram.com; it needs the real profile URL.
3. More posts, with cover images.

## Owner-side tasks (Claude can't do these)
- Create the Upstash Redis database (Vercel Marketplace → Upstash, or upstash.com) and connect it to the project, so production rate limits are shared.
- Revoke the old leaked EngageAI key and delete any `ENGAGEAI_*` or `NEXT_PUBLIC_ENGAGEAI_KEY` vars left in Vercel.
- An is-a.dev subdomain has to be requested by the owner (is-a.dev rejects AI-generated requests).
