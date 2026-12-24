# 0010: Redesign foundation: tokens, type, header, footer and menu

**PR:** [#21](https://github.com/chiduso-sh/wsh-alive/pull/21) · first of the redesign stack (spec: `docs/design/WSH-Alive-design-handoff.md`)

## The problem

The redesign changes every page, but every page leans on the same few things: the colour tokens, the two fonts, the container and grid, the motion rules, and the header and footer. Building those once, before any page, keeps each page PR small and stops the pages drifting apart.

## What changes for you

- **New palette and type, site-wide.** Forest, paper, moss and sage-soft grounds with a sprout accent; Fraunces for headings and Inter for text. Every old token class (`bark`, `sage`, `earth`, `cream`, …) is swapped for its new equivalent, so pages not yet redesigned still read well on paper.
- **New header.** Logo, the six nav links (Journal and Mindfulness are new), and a Subscribe pill. It sits on forest on Home, the pillar pages and Subscribe, and on paper everywhere else. After 80px of scroll it compacts and blurs, hides when you scroll down and comes back when you scroll up. The current page is underlined.
- **New mobile menu.** Below 1024px the links move into a full-screen forest overlay with big serif links, a "Join the weekly letter" button and small links.
- **New footer.** Link columns, the giant wordmark and a "not medical advice" line.
- The search button from the mockups is **left out**, because the site has no search yet.

## Decisions and why

- **Tokens only in `@theme`.** Components use `bg-forest`, `text-muted` and so on, never hex. The text tokens are named `body` and `muted` so the classes read `text-body` / `text-muted`, as the spec writes them.
- **The header's tone comes from the route.** The header stays in the root layout (one instance, correct focus order), and a `DARK_ROUTES` set decides dark or light. A page whose first band is forest just starts with a forest section, so the two read as one band. In React terms, it's like a layout reading the router to pick a theme prop rather than every page rendering its own header.
- **Layout classes copy the mockup.** `.wrap`, `.sec` and the `.g2/.g3/.g4` grids hold the four breakpoints (390 / 834 / 1440 / 1920) in one place. They sit in the components layer, so a page can still override them with a Tailwind utility.
- **Motion is CSS.** Keyframes only define their start state, and one `prefers-reduced-motion` block switches everything off, so nothing can be stuck hidden. Scroll reveals use `animation-timeline: view()`; browsers without it just show the content.
- **Same-day posts sort by slug.** Two posts share 22 Dec, so "newest" is now stable from build to build.

## How it works

`app/globals.css` holds the tokens, type sizes, layout classes, motion and the restyled `.prose`. `app/layout.tsx` loads Fraunces (variable, with the optical-size axis) and Inter through `next/font`. A one-line inline script marks returning visitors so the home intro plays once per session. `components/SiteHeader.tsx` (client: scroll state and menu), `components/SiteFooter.tsx`, `components/ui.tsx` (Eyebrow, Badge, ButtonLink, TextLink, Wordmark, SectionHeader) and `components/Icon.tsx` are the shared pieces. `lib/format.ts` formats dates as "22 Dec 2026".

## Tests

- `npm run lint`, `npm test` (64), typecheck and `npm run build` pass.
- In the production build: checked `/blog` and `/about` at 1440 and 390px. The menu opens, traps focus, closes on Escape, gives focus back to the menu button and unlocks scrolling. No page scrolls sideways.

## Not in this PR

- The page layouts themselves. Each page is its own PR stacked on this one: Home, Journal, pillars, Article, About, Subscribe, Contact, Privacy, 404 and the chat.
- Search.
