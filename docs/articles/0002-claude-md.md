# 0002: CLAUDE.md for the project as it is now

**PR:** [#13](https://github.com/chiduso-sh/wsh-alive/pull/13)

## The problem

`CLAUDE.md` is the file Claude Code reads at the start of every session in this repo. The copy in the root was never committed and was badly out of date. It described the EngageAI widget, its proxy route and its workarounds, all removed when the Gemini assistant replaced it. It listed a newsletter that "doesn't send anything" and four separate category pages. Its TODO list was mostly finished work.

A stale instructions file is worse than none. A new session would trust it and go looking for `components/EngageAIWidget.tsx`, or "fix" problems that no longer exist.

## What changes for you

- `CLAUDE.md` is now committed, so every session, on any machine or in the cloud, starts from the same instructions.
- It describes the real architecture: posts and their validation, the shared category list, the Gemini assistant and its tools, the stateless newsletter, `siteUrl()` and the rate limiter.
- Your working rules are written down: a branch and PR per change, retargeting stacked PRs before merging, merging only when you say so, an article per PR, and the CRLF caveat.
- Lessons that cost time are kept as "Gotchas": which Gemini model to use and why, Resend demo mode, what never to log, the CSS import order, the MDX version.
- The backlog is current, and the tasks only you can do (revoking the old EngageAI key, the is-a.dev request) are listed apart.

## Decisions and why

- **Don't repeat the README.** Setup, env vars and the article format live in the README, which `CLAUDE.md` links to. Two copies would drift apart.
- **Keep the "why" with each rule.** "Use Flash-Lite" on its own invites someone to try Flash again. With the reason attached (slow, small free quota), the rule survives.
- **Keep the design tokens.** They're short and stop a session from inventing new colours.
- **Drop all EngageAI detail.** The code is gone; only the key revocation still matters, and it's listed as your task.

## How it works

Nothing runs. Think of `CLAUDE.md` as the onboarding doc you'd give a new developer on their first day. It isn't the code's API docs (that's the README); it's the house rules and the "here's what bit us" notes. Claude Code loads it automatically, the way a bundler picks up a config file without being told to.

## Tests

- Checked each statement against the code: routes, tool names, `logError` in the chat route, `dynamicParams` on both dynamic routes, the default model, and that `lib/posts-client.ts` and `/api/posts` have no callers.
- `npm run build` still passes (docs-only change).

## Not in this PR

- The backlog items themselves: tests and CI, Upstash, self-hosted fonts, removing the unused posts client and API, and the Instagram link.
