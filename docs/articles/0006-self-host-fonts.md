# 0006: Self-host the fonts

**PR:** [#17](https://github.com/chiduso-sh/wsh-alive/pull/17)

## The problem

The site's two fonts — Playfair Display for headings and the logo, Jost for everything else — were loaded from Google Fonts with a CSS `@import` at the top of `app/globals.css`. That means every visitor's browser made a request to `fonts.googleapis.com` (and then `fonts.gstatic.com`) on each visit, handing Google their IP address and browser details, and adding a third-party round trip to the critical path before text could paint in the real typeface. `/privacy` had to disclose it. This is backlog item #2.

## What changes for you

- The fonts now ship from this site itself. A visitor's browser makes **no request to Google** — verified in the browser: zero `fonts.g*` requests, and the fonts still resolve to Playfair and Jost.
- The page looks the same. Same families, weights and the logo's italic; I matched the exact faces the old `@import` loaded.
- Slightly faster first paint of styled text (no third-party connection to set up) and no dependency on Google being reachable.
- `/privacy` no longer mentions Google Fonts; it now says fonts are self-hosted. The "last updated" date moved to December 18, 2026.

## Decisions and why

- **`next/font/google`, not downloading `.woff2` files by hand.** At **build time** Next fetches each font, stores it in the build output, and emits `@font-face` rules that serve from this origin — so the privacy win (no visitor request to Google) holds, without me committing binaries or writing font-face CSS. Build time still touches Google; visitors never do. The React analogy: it's like replacing a runtime `<script src="cdn…">` with a bundled import — the dependency moves into your build instead of your users' browsers.
- **CSS variables, not font names.** `next/font` generates hashed family names, so each font is configured in `app/layout.tsx` with `variable: "--font-playfair"` / `"--font-jost"`, the variables are attached to `<html>`, and `globals.css` references `var(--font-playfair)` / `var(--font-jost)` (with the plain family name kept as a fallback). This keeps the Tailwind `@theme` tokens (`--font-serif`, `--font-sans`) and the hand-written `.prose` rules working unchanged.
- **Matched the old faces exactly.** The previous `@import` requested Playfair 400/500 plus 400 italic (the logo's " Alive"), and Jost 300/400/500 with no italic (so emphasised text was faux-italic). I requested the same, so nothing shifts. `display: "swap"` matches the old `&display=swap`.
- **Dropped the `@import` ordering gotcha.** With no Google `@import`, the rule that it must precede `@import "tailwindcss"` is gone; `CLAUDE.md` is updated to describe the `next/font` setup instead.

## How it works

`app/layout.tsx` calls `Playfair_Display(...)` and `Jost(...)`, spreads their `.variable` classes onto `<html>`, and `globals.css` points `--font-serif` / `--font-sans`, `body`, and the `.prose` headings at those variables. Post content and every component that used `font-serif` / `font-sans` utilities or the raw family names keeps working — only the source of the font bytes changed.

## Tests

- `npm run lint`, `npm test` (64), `npm run build` and `npm run typecheck` all pass. The build downloads and inlines the fonts.
- In the production build (`next start`, port 3123): the network panel shows **no** `fonts.googleapis.com` / `fonts.gstatic.com` requests; computed styles resolve to Playfair (logo/headings) and Jost (body); the logo's " Alive" is still italic. A screenshot of the home page confirms the type is unchanged.

## Not in this PR

- Any visual redesign — this is a like-for-like swap of where the fonts come from.
- A Content-Security-Policy tweak. There's no font `@import` to allowlist any more, but the site has no CSP to tighten here.
