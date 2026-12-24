# 0015: Redesign About page: philosophy, beliefs, editorial test

**PR:** [#26](https://github.com/chiduso-sh/wsh-alive/pull/26) · stacked on [#25](https://github.com/chiduso-sh/wsh-alive/pull/25) (mockup: `docs/design/reference/About.html`)

## The problem

About was three paragraphs and a small button in a narrow column. It's the page that explains why the journal exists, and the mockup turns those same three paragraphs into three bands, so each idea gets its own room.

## What changes for you

- **Hero.** "Our philosophy", a large "Wellness is a *lifelong practice.*" and the founding paragraph. Next to it, the home page's tree-rings illustration sits on a forest panel and draws in the same way.
- **What we believe.** On sage, "We believe fitness is *simple.*" and three cards (Move, Eat, Rest), each with its number and the pillar's line icon, then "*Over years, not weeks.*"
- **Our editorial test.** A forest band: "Will this still make sense in *ten years?*", the paragraph about the publishing test, and a sprout "Read the journal" button.

All the wording is the existing copy, split across the bands. Nothing new is claimed.

## Decisions and why

- **Reuse the rings, not a new drawing.** The mockup's About art is the same rings-and-sprout figure as the home hero. Using `RingsIllustration` keeps one copy of the SVG, so a tweak to the art shows on both pages.
- **The beliefs are a list.** The three cards are a `<ul>` of `<li>`s, so a screen reader announces "list, 3 items". The numbers 01 to 03 are hidden from it because the order is already in the list.
- **Each band is labelled by its heading.** `aria-labelledby` on the two sections lets screen reader users jump between "We believe fitness is simple" and "Will this still make sense in ten years?" as landmarks.
- **The header stays light.** The page opens on paper, so `/about` isn't in `DARK_ROUTES`.

## How it works

`app/about/page.tsx` is a server component with no data. The three beliefs are a small array mapped to cards; in React terms it's the same as rendering a list from props, only the props live in the file. The bands use the shared `.wrap`, `.sec` and `.g3` layout classes, and `reveal` fades each block in as it scrolls into view.

## Tests

- Lint, typecheck and the production build pass.
- Viewed in the production build at 1440 and 390px: the cards sit three across on desktop and stack on phones, and nothing scrolls sideways.

## Not in this PR

- A team or author section. The mockup has none, and the site has one author.
