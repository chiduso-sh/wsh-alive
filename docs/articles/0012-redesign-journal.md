# 0012: Redesign journal: pillar chips, latest article and grid

**PR:** [#23](https://github.com/chiduso-sh/wsh-alive/pull/23) · stacked on [#22](https://github.com/chiduso-sh/wsh-alive/pull/22) (mockup: `docs/design/reference/Journal.html`)

## The problem

`/blog` was a plain three-column grid of old-style cards. The mockup gives it a large title, a row of pillar chips, the newest article as a wide feature and the rest in a grid.

## What changes for you

- **Title row.** "The WSH Alive *Journal*" with a line that counts itself: "Five articles across four pillars, newest first." It updates as posts are added.
- **Pillar chips.** All, Workouts, Nutrition, Lifestyle, Mindfulness, each with its count ("soon" for an empty pillar). "All" is marked as the current page.
- **Latest article.** The newest post, cover beside the text, with a "Latest" badge and "Read the article".
- **Grid.** Every other post: one column on phones, two on tablets and laptops, four from 1600px.
- **Newsletter band.** A short forest band with one "Join the community" button to `/subscribe`. The full form stays on the homepage.

## Decisions and why

- **Chips are links, not an in-page filter.** Each pillar already has its own static page, so a chip just goes there. That needs no client JavaScript, the URL is shareable, and the back button works. The pillar pages (next PR) reuse the same chips with their own chip marked current.
- **One card component, four layouts.** `ArticleCard` gains a `feature` layout for the latest article. The cards on Home, the journal and the pillar pages share one source, so a style fix lands everywhere at once. In React terms, it's one component with a `variant` prop rather than four look-alike components.
- **The count is spelled out.** "Five articles" reads better than "5 articles" in an editorial line. Numbers past twelve fall back to digits.

## How it works

`app/blog/page.tsx` stays a server component. It reads the sorted posts and `categoryCounts()` at build time, gives the first post to the feature card and the rest to the grid. `components/FilterChips.tsx` builds the chip row from `lib/categories.ts`; `components/NewsletterCta.tsx` is the short newsletter band.

## Tests

- Lint, typecheck, 66 unit tests and the production build pass.
- In the production build: checked `/blog` at 390, 1440 and 1920px. The chips wrap on mobile, the grid goes one, two and four across, and nothing scrolls sideways. Every card's `aria-labelledby` points at a heading that exists.

## Not in this PR

- The pillar pages, which reuse these chips: next PR.
- Pagination. With five posts it isn't needed yet.
