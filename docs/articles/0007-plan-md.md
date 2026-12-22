# 0007: A root plan.md for the timeline

**PR:** [#18](https://github.com/chiduso-sh/wsh-alive/pull/18)

## The problem

The roadmap lived in two places that don't answer "what's next at a glance." The `## Backlog` in `CLAUDE.md` is an agent instruction file, and the `docs/articles/` are a backward-looking record of why each merged PR happened. Neither gives a single, forward-looking view of what's shipped, what's next, and what's blocked on me. I wanted one file at the repo root to glance at.

## What changes for you

- A new `plan.md` at the repo root. Open it to see the timeline: **Shipped**, **Next up** (the items waiting on my input or content), **Owner-side / blocked**, **Someday**, and a short **Housekeeping** note.
- Nothing in the app changes — this is a documentation file only.
- The "why" history still lives in `docs/articles/`; `plan.md` links there instead of repeating it.

## Decisions and why

- **Root, not `docs/`.** I asked for it at the root so it's the first thing visible in the file list — a dashboard, not buried documentation. The React analogy: it's the project's `README` for *future* work, the way a `README` is for *current* usage.
- **Checklists grouped by who's blocking.** "Next up" items are tagged with what they need (a URL, content, an owner-side step), so it's obvious which ones I can act on versus which are waiting on me. This mirrors the `CLAUDE.md` backlog but adds the shipped history and the blocked/someday buckets.
- **Link, don't duplicate, the history.** `plan.md` points at `docs/articles/README.md` for the per-PR explainers rather than restating them, so there's one source of truth for the past and one for the future.
- **Kept `CLAUDE.md`'s backlog too.** That list is what the coding agent reads; `plan.md` is what a person reads. They can drift, so the plan notes that articles hold the authoritative history.

## How it works

It's a static Markdown file — no code, no build impact. It carries a `Last updated` date and is meant to be edited by hand (or by an agent) as items ship or new ones appear.

## Tests

None needed — documentation only. `npm run build` is unaffected (Markdown outside `content/` and `app/` isn't part of the app).

## Not in this PR

- Automating the plan from git/PR history — it's hand-maintained for now.
- Any backlog work itself (Resend domain, Instagram link, more posts) — those are tracked *in* the new plan.
