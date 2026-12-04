# 0001: A README that describes this project

**PR:** [#12](https://github.com/chiduso-sh/wsh-alive/pull/12)

## The problem

The README was still the one `create-next-app` generates. It told visitors to edit `app/page.tsx`, mentioned the Geist font (the site uses Playfair Display and Jost) and said nothing about the assistant, the newsletter or how to run the project. For a portfolio repo, the README is the first thing a recruiter or reviewer opens, so it was underselling the work and, worse, describing a different project.

The GitHub "About" box was also empty apart from the website link.

## What changes for you

- The README now says what WSH Alive is, links the live site, and lists what it does: the journal, the Gemini assistant and its three tools, and the Resend double opt-in newsletter.
- Setup is copy-and-paste: install, copy `.env.local.example`, run. A table explains every environment variable, which ones are optional and what happens without them.
- A short "Writing an article" section documents the frontmatter, the allowed categories and the slug rule, which the build now enforces.
- "Security notes" and "Known limitations" state plainly what is protected and what isn't yet (Resend demo mode, the in-memory rate limiter, no tests).
- Separately from this PR, the repo's About box gets a one-line description and topics, so it shows up in GitHub search.
- This is the first article, so `docs/articles/` and its index are created here.

## Decisions and why

- **Written for two readers.** The top half (pitch, live link, features, stack) is for someone skimming a portfolio. The bottom half (env vars, layout, article format) is for whoever runs the code, including future you.
- **Honest limitations.** Listing what's missing reads better to a reviewer than pretending it's finished, and it keeps the backlog visible.
- **No badges or screenshots yet.** There's no CI to badge, and screenshots go stale with every design change. Both can come later.
- **The env table mirrors `.env.local.example`.** That file stays the source of truth; the README explains it.

## How it works

Nothing runs: this PR only adds Markdown. If the app were a React component, the README would be its props documentation. It describes the inputs (env vars, post frontmatter) and what you get back, without you having to read the implementation.

## Tests

- Checked each claim against the code: tool names in `lib/assistant/tools.ts`, env vars in `.env.local.example`, the frontmatter schema in `lib/posts.ts`, routes in `app/`.
- Checked that every file the README links to exists.
- No build change, but `npm run build` still passes.

## Not in this PR

- The untracked `CLAUDE.md` in the repo root still describes the old EngageAI setup. Updating and committing it is its own task.
- Tests and CI, the Upstash rate limiter and a licence file are still on the backlog.
