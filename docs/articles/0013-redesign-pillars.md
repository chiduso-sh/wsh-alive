# 0013: Redesign pillar pages: forest hero, grid and empty state

**PR:** [#24](https://github.com/chiduso-sh/wsh-alive/pull/24) · stacked on [#23](https://github.com/chiduso-sh/wsh-alive/pull/23) (mockups: `docs/design/reference/Category.html`, `CategoryEmpty.html`)

## The problem

`/workouts`, `/nutrition`, `/lifestyle` and `/mindfulness` were a plain heading over the old card grid, and an empty pillar said only "No articles yet". The mockups give each pillar a forest hero and turn the empty case into a page worth landing on.

## What changes for you

- **Forest hero.** "01 Pillar", the pillar's name in very large type, the article count, and the pillar's icon in a moss circle. A row of "Other pillars" links sits underneath.
- **A pillar with posts** shows them in a two-column grid, then "Explore the *other pillars*" with the three other pillar cards, then the newsletter band.
- **An empty pillar** (Mindfulness today) shows a "First essays soon" badge in the hero, a sage panel with the breath art, "No articles yet — *check back soon*", a "Join the weekly letter" button and a link back to the journal. Below it, "In the meantime" offers two quieter reads.
- `PostCard` is gone; every list on the site now uses `ArticleCard`.

## Decisions and why

- **"Quieter reads" come from the art.** The two suggestions are the newest posts whose cover motif is waves, sunrise or breath (today: the slow-movement and morning-stillness posts). That follows the mockup's picks without a hand-kept list. With fewer than two such posts, it falls back to the newest two.
- **The empty state points to the letter.** An empty page with nowhere to go is a dead end; the letter is where the first essay will appear, so that's the main button.
- **Badge gets a `tone`.** The hero badge is sprout on forest. Passing a colour class over the default would leave two background classes fighting, so `Badge` takes `tone="sage" | "sprout"` instead.
- **The pages stay static.** All four are still built at build time with `dynamicParams = false`; any other top-level path is a 404.

## How it works

`app/[category]/page.tsx` reads that pillar's posts and the counts for all pillars, then renders either the grid and "Explore" section or `EmptyState` and "In the meantime". In React terms, it's one page component with two branches on `posts.length`, not two routes. `components/EmptyState.tsx` reuses `ArtFrame` from the cover art.

## Tests

- Lint, typecheck, 66 unit tests and the production build pass; all four pillar pages are prerendered.
- In the production build: checked `/workouts` and `/mindfulness` at 1440 and 390px. The hero, grid, other-pillar cards and the empty state match the mockups, and nothing scrolls sideways.

## Not in this PR

- The article page: next PR.
