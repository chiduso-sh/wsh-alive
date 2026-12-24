# 0016: Redesign Subscribe, its sent state, and the confirm and unsubscribe pages

**PR:** [#27](https://github.com/chiduso-sh/wsh-alive/pull/27) · stacked on [#26](https://github.com/chiduso-sh/wsh-alive/pull/26) (mockups: `Subscribe.html`, `SubscribeSent.html`, `SubscribeConfirmed.html` in `docs/design/reference/`)

## The problem

`/subscribe` was the home page's newsletter panel on its own. After sending, the card just said "Check your inbox". The confirm and unsubscribe pages were small sage cards with a 🌿 in the title and clay buttons from the old design.

## What changes for you

- **`/subscribe`.** A forest hero with "Grounded in your inbox, *every Sunday.*", three benefit rows (a workout tip, a seasonal recipe, something to carry), and the sign-up card. Below it, "How it *works*" in three numbered steps, and a sage note about Resend linking to the privacy page.
- **After sending.** The page becomes "Check your *inbox.*": a mail icon, the address you typed, a spam-folder hint, then **Back to the journal** and **Use a different email** (which brings back the empty form). The header turns light to match.
- **Confirm link** (`/subscribe/confirm`). The same layout for every state: confirm with a button, "You're *in.*" (Start reading, Our philosophy), "This link has *expired.*" (Sign up again) and "Something went *wrong.*".
- **Unsubscribe** (`/unsubscribe`). Same layout: "Unsubscribe?" with the button, done, invalid link, and error.
- No emoji in any title.

## Decisions and why

- **Sent is a state, not a page.** There's no `/subscribe/sent` route, so the address stays in memory and never goes into a URL or history. Reloading gives the empty form, which is what you'd want anyway.
- **One `StatePage` for all eleven states.** Icon circle, eyebrow, title with an italic tail, body and actions. Confirm, unsubscribe and sent all use it, so they can't drift apart. `NoticeCard` is gone.
- **The header tone override.** The header picks dark or light from the route, but the sent state is light on a dark route. `lib/header-tone.ts` is a tiny store (`useSyncExternalStore`) the page sets while showing the state and clears when it unmounts. In React terms it's a one-value context that lives outside the tree, so the root layout doesn't need a provider.
- **Focus follows the state.** After sending, focus moves to the "Check your inbox" heading, so a screen reader announces it. "Use a different email" puts focus back in the name field. `flushSync` makes sure the new state is on screen before focus moves.
- **Confirming still takes a click.** The emailed link opens a page with a POST button, because mail scanners pre-fetch links. That logic is unchanged; only the look moved.
- **New copy is the mockup's**, as approved: the benefit sub-labels, the three steps (taken from the privacy page), and the sent and confirmed text. Every other state keeps its existing words.

## Tests

- Lint, typecheck, 70 tests and the production build pass.
- In the production build at 1440 and 390px, with `fetch` stubbed in the browser so no email went out: an empty submit shows the name error and focuses it; a valid submit shows the sent state with the address, a light header and focus on the heading; "Use a different email" returns an empty form with a dark header; leaving the page resets the header. Confirm (done, expired) and unsubscribe (no token, done) render. Nothing scrolls sideways.

## Not in this PR

- A real end-to-end subscribe. In Resend's demo mode it can only email the owner's address.
