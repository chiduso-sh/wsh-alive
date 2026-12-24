# 0011: Redesign home: hero, pillars, featured reads, quote and newsletter

**PR:** [#22](https://github.com/chiduso-sh/wsh-alive/pull/22) · stacked on [#21](https://github.com/chiduso-sh/wsh-alive/pull/21) (mockup: `docs/design/reference/index.html`)

## The problem

The homepage still used the old layout: an emoji category bar, hex-coloured SVG art inside the page file, and a newsletter form styled for the old palette. The mockup replaces all of it with five bands that the other pages reuse pieces of.

## What changes for you

- **Hero (forest).** "Move well. Eat well. *Live rooted.*", the tree-ring illustration with a growing sprout, and a card for the newest post on top of it. The rings draw outward once per session; on later visits the page shows them already drawn.
- **Four pillars.** Numbered cards (01 to 04) with a line icon and the live article count. Mindfulness has no posts yet, so it shows "First essays soon".
- **Featured reads.** One large card and three compact ones, then a dashed "Browse every article" link. The hero already shows the newest post, so Featured starts at the second one and no post appears twice.
- **Pull quote (sage).** A line from a post, shown only when a post sets `pullQuote` in its frontmatter. The band links back to that post.
- **Newsletter panel (forest).** The three-benefit list plus a new sign-up card with visible labels, a "Joining…" state, field-level errors and an in-place "Check your inbox" confirmation. `/subscribe` uses the same panel until its own PR.

## Decisions and why

- **Cover art is data, not markup.** Each post gets a flat illustration from six motifs (`barbell`, `bowl`, `plate`, `waves`, `sunrise`, `breath`). A post can pick one with `art:`; otherwise its category's default is used, and a `coverImage` replaces the art. So a new post gets a fitting cover with no design work, and the cards, journal and article header all draw from one component (`CategoryArt`).
- **SVG hex stays in the art.** The illustrations need about twenty exact colours, many of which aren't site tokens. The no-hex rule is for UI; the art files are the exception, like the email templates.
- **The whole card is one link, named by its title.** `aria-labelledby` points at the heading, so a screen reader hears "The anabolic window is a myth…", not "Nutrition 6 min read 22 Dec…".
- **The form keeps the old logic.** The same `/api/subscribe` call, the shared validator and the honeypot field are unchanged; only the markup and states changed. The validator is run once more with a stand-in email to tell whether its message is about the name or the email, so the error sits under the right field.
- **The intro is CSS.** `IntroFlag` only sets a session flag after 2.6 seconds. The animations themselves are plain CSS classes, so turning on reduced motion, or coming back later in the session, shows the finished drawing.

## How it works

`app/page.tsx` is a server component: it reads the posts and the per-category counts at build time and passes them to the cards. In React terms, the page is the data loader and every band is a presentational component taking props. The new pieces are `CategoryArt`, `RingsIllustration`, `ArticleCard` (lead, compact and grid layouts), `PillarCard`, `NewsletterPanel` and `SubscribeForm`. `CategoryBar` and `NewsletterForm` are deleted; `PostCard` stays until the Journal and pillar PRs replace it.

## Tests

- Two new unit tests: a same-day tie sorts by slug and `categoryCounts` returns zeros; `art` and `pullQuote` parse, and an unknown motif fails the build. 66 tests pass.
- Lint, typecheck and the production build pass.
- In the production build: checked Home at 390, 1440 and 1920px. The hero card moves under the rings on mobile, the pillars stack, and the page never scrolls sideways.

## Not in this PR

- The Journal, pillar and article pages (they still use `PostCard`), which are the next PRs in the stack.
- The `/subscribe` page's own hero and "how it works" section.
