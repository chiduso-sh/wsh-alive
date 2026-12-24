# 0021: Lighthouse pass, and a lighter chat launcher

**PR:** [#32](https://github.com/chiduso-sh/wsh-alive/pull/32) · stacked on [#31](https://github.com/chiduso-sh/wsh-alive/pull/31)

## The problem

The redesign spec asks for a Lighthouse accessibility score of 95 or more. I ran Lighthouse 13.9.1 on 12 pages, mobile and desktop, against the production build. Accessibility, best practices and SEO were fine. Mobile performance was not: the home page scored **73**, with 1.67 s of Total Blocking Time.

The biggest avoidable cost was the chat. Every page loaded the AI SDK chunk (about 345 KB raw, ~80 KB of it unused at load) for a panel that starts closed. Lighthouse listed it as the largest "unused JavaScript" item on every page.

## What changes for you

Nothing you can see. The "Ask WSH" pill looks and behaves the same. The panel's code now downloads the first time someone opens it. It also starts downloading when the pointer moves over the pill, or the pill gets keyboard focus, so it's usually ready by the click.

Mobile performance before → after:

| Page | Before | After |
|---|---|---|
| Home | 73 | 95 |
| Workouts | 87 | 98 |
| Mindfulness | 88 | 96 |
| Article | 90 | 97 |
| Privacy | 91 | 97 |

Desktop is 100 on every page. Best practices is 100 everywhere.

## Decisions and why

- **Split, don't trim.** `AssistantChat` is now only the launcher, the open state and the `wsh:open-chat` listener. `ChatPanel` holds `useChat`, the transport and the message rendering, loaded with `next/dynamic` and `ssr: false`. In React terms, it's `React.lazy` around the panel, with the launcher outside the Suspense boundary.
- **The panel stays mounted after the first open.** Closing hides it but keeps `useChat` alive, so a reply that is still streaming isn't cut off. This matches the old behaviour.
- **The draft is derived state, not an effect.** "Ask about this" passes `{ text }` as a fresh object each time. The panel compares it to the last one it saw during render, so asking about the same article twice still fills the input. React's lint rule forbids setting state from an effect here.

## Lighthouse findings I left alone

- **Colour contrast (95–96 on some pages).** Lighthouse samples text while the scroll-reveal and intro animations are mid-fade, so it measures blended colours like `#c2c2ba` on `#efede3`. I re-ran those six pages with Chrome's `--force-prefers-reduced-motion`: every one scored 100 with no contrast failures.
- **SEO 63 on `/subscribe/confirm` and `/unsubscribe`.** These pages are `noindex` on purpose: they're token links from emails.
- **The 404 page.** Lighthouse refuses to audit a page that returns HTTP 404, which this one correctly does.
- **"Label doesn't match content" on the home hero card.** It carries zero weight in the score, and cards are named by their title on purpose (article 0011).

## Tests

- Lint, typecheck, the 70 unit tests and the production build pass.
- In the browser, the chat chunk isn't fetched on page load, and is fetched on first open.
- "Ask about this" fills the draft and focuses the input. Close returns focus to the launcher, and reopening keeps the input.
- A message sent through a stubbed `/api/chat` shows the error bubble.

## Not in this PR

- The remaining ~200 ms of mobile blocking time is mostly React hydration. Shrinking it means fewer client components, which is a separate change.
