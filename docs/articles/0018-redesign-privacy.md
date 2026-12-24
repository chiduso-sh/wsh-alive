# 0018: Redesign Privacy page: summary, contents, warning callout

**PR:** [#29](https://github.com/chiduso-sh/wsh-alive/pull/29) · stacked on [#28](https://github.com/chiduso-sh/wsh-alive/pull/28) (mockup: `docs/design/reference/Privacy.html`)

## The problem

Privacy was a long single column of prose. The one sentence that matters most, that the Gemini free tier lets Google use and review chat prompts, sat in the middle of a paragraph in bold. "What we never do" was a plain bulleted list.

## What changes for you

- **Header.** "Your data, *kept simple.*" and "Last updated 18 Dec 2026", in the site's date format.
- **Summary panel.** The intro sentence on sage with four tiles: No accounts, No advertising, No analytics, No cookies (two by two on phones).
- **On this page.** The same sidebar as articles from 1024px, and the collapsible box below that, listing the seven sections.
- **Warning callout.** The Gemini free-tier sentence now stands on its own in a warm callout with a clay warning icon.
- **What we never do.** Three bordered rows, each with a forest ✕ circle.

Every word of the policy is unchanged, including the free-tier paragraph, which the chat's notice strip relies on.

## Decisions and why

- **Copy is untouched.** A privacy policy is a promise, so the redesign only changed its structure. The only edit is where one paragraph splits: "...to generate each answer." ends the paragraph, and the free-tier sentences move into the callout.
- **`LAST_UPDATED` is now an ISO date** (`2026-12-18`), formatted by the same `formatDate` as the articles and wrapped in `<time dateTime>`. Change it whenever what the site collects changes, as before.
- **Section ids come from `slugify`**, the same function the article headings use, so `/privacy#the-assistant` is a stable link the chat can point to later.
- **The contents list reuses the article's components.** `TocSidebar` and `TocDetails` take a list of `{id, text}`. Here it's a fixed list instead of one read from Markdown, the way a React list component doesn't care where its props come from.
- **Prose is 18px here** (19 on articles), as the spec asks, through a `prose-policy` modifier. The callout and list get small `.prose` overrides so the article's bullet and link styles don't leak into them.
- **One shared tweak:** the first element in any `.prose` block no longer gets a top margin, so the text lines up with the top of the contents sidebar. The article page benefits too.

## How it works

`components/privacy.tsx` holds `PrivacySummary`, `WarningCallout` and `NeverList`, all server components. The callout uses the `warn-bg`, `warn-line` and `warn-ink` tokens added in the foundation PR.

## Tests

- Lint, typecheck, 70 tests and the production build pass.
- Viewed in the production build at 1440 and 390px. Every contents link points at a real heading, "The assistant" is highlighted when scrolled to, the tiles are 4 across and 2×2, and nothing scrolls sideways.

## Not in this PR

- Linking the chat's notice strip to `#the-assistant`; that comes with the chat restyle.
