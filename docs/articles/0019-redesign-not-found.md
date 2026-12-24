# 0019: Redesign the 404 page

**PR:** [#30](https://github.com/chiduso-sh/wsh-alive/pull/30) · stacked on [#29](https://github.com/chiduso-sh/wsh-alive/pull/29) (mockup: `docs/design/reference/NotFound.html`)

## The problem

The 404 was a grey "404", a title and one small "Back to home" button. Someone who lands on a dead link (an old URL, a typo) had one way out and nothing that looked like the rest of the site.

## What changes for you

- **"4◯4".** A huge Fraunces 4, the tree-rings illustration as the zero (it draws in, and the sprout sways), then another 4.
- **The same words.** "404", "Page not found" and "This page has wandered off the trail."
- **Two ways back.** **Back to home** (forest) and **Browse the journal** (outlined).
- **Or pick up a pillar.** Four pill links with each pillar's icon.

It shows for any unknown URL, including an unknown article or pillar slug, since those routes use `dynamicParams = false`.

## Decisions and why

- **The rings are the same component as on Home and About.** `RingsIllustration` sits inside an inline-block span sized in `em`, so it scales with the 4s at every breakpoint (140px on phones, 300px on wide screens) without its own breakpoints.
- **The big "4◯4" is hidden from screen readers.** It's decoration, and reading out "4, image: tree trunk..., 4" would be noise. The `h1` "Page not found" carries the meaning.
- **The pillar links are a labelled `nav`.** "Or pick up a pillar" names it, so screen reader users can find it by landmark. The list comes from `lib/categories.ts`, so a new pillar shows up here automatically.
- **The page gets a title.** `metadata.title` is "Page not found", so the tab and history read "Page not found | WSH Alive" instead of the bare site name. Next still sends HTTP 404.

## Tests

- Lint, typecheck and the production build pass.
- In the production build, `/no-such-page` and `/blog/no-such-post` both return 404 with this page and the new title. At 1440 and 390px the rings sit in line with the 4s, the buttons stack on phones, and nothing scrolls sideways.

## Not in this PR

- Search suggestions for the missing URL. Search is hidden for now.
