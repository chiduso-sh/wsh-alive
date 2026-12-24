# 0014: Redesign article page: header, contents, research parts and Ask

**PR:** [#25](https://github.com/chiduso-sh/wsh-alive/pull/25) · stacked on [#24](https://github.com/chiduso-sh/wsh-alive/pull/24) (mockup: `docs/design/reference/Article.html`)

## The problem

An article was a narrow column of plain Markdown: no cover, no way to jump between sections, and the research posts' sources showed as "(DOI)" links in brackets. The mockup adds a full header, a 21:9 cover, an "On this page" sidebar, styled research parts and a way to ask the assistant about the piece.

## What changes for you

- **Header.** Back link, pillar badge, the title, the excerpt, and a meta line ("22 Dec 2026 · 7 min read · Research-led") with **Copy link** and **Ask about this** buttons.
- **Reading progress.** A thin moss bar at the top fills as you scroll.
- **Cover.** The post's art (or `coverImage`) at 21:9, 16:10 on phones.
- **On this page.** From 1024px a sticky sidebar lists the sections and highlights the one you're reading; below that it's a collapsible box above the text.
- **Research parts.** DOI links become small pills, the LIFTMOR line is a pull quote, "+41%" is a forest stat card, the "What this means" list is numbered step cards, and the closing disclaimer is a footnote.
- **Ask card, Keep reading, newsletter band.** "Got a question about this article?" opens the assistant. Keep reading shows three posts, same pillar first.

## Decisions and why

- **Contents come from the Markdown, ids from one function.** The table of contents reads the `## ` lines, the MDX `h2` sets its `id` from its rendered text, and both run through `slugify()`. A test checks every real post has unique, non-empty ids. Adding a heading needs no extra markup.
- **Writing stays Markdown.** `[DOI](https://doi.org/...)`, `> quote` and `1.` lists keep working in any Markdown preview and just render better here. Only the stat and footnote are tags (`<Stat>`, `<Footnote>`). The two research posts were re-marked to use them: no wording changed, except the LIFTMOR quote moved from an inline italic to its own line.
- **"Ask about this" opens the chat with a draft, it doesn't send.** It fires a `wsh:open-chat` window event that the chat listens for; the message box is filled with "I just read ..." and the visitor finishes the question. In React terms, it's a tiny event bus instead of lifting the chat's open state into a context that every page would have to sit inside.
- **The Ask card doesn't overclaim.** The assistant only sees titles and excerpts, so the card says it can "talk it through and point you to related reads", not that it answers from the article.
- **The progress bar is CSS.** `animation-timeline: scroll(root)` drives it with no script. Browsers without it, and visitors with reduced motion, don't see a bar at all.

## How it works

`app/blog/[slug]/page.tsx` renders the header, cover and body. `lib/toc.ts` holds `slugify`, `headings` and `nodeText`; `components/mdx.tsx` is the MDX component map; `components/TableOfContents.tsx` (client) tracks the section under the top 30% of the window; `components/ArticleActions.tsx` (client) holds the two buttons. The prose styles for quotes, steps and DOI pills are in `app/globals.css`.

## Tests

- New `tests/toc.test.ts`: slugs, heading extraction (inline Markdown, code fences), unique ids across all posts, and that rendered heading text gives the same id. 70 tests pass.
- Lint, typecheck and the production build pass.
- In the production build: checked the rep-ranges and whole-foods articles at 1440 and 390px. The sidebar highlights the current section, the mobile contents box opens, "Ask about this" opens the chat with the draft and focus in the box, and Escape closes it. Nothing scrolls sideways.

## Not in this PR

- The chat panel's own restyle (the last PR in the stack).
- Footnote numbering for individual sources; the posts cite inline with DOI pills.
