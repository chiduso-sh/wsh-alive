# 0017: Redesign Contact page: email panel, Copy address, Ask card

**PR:** [#28](https://github.com/chiduso-sh/wsh-alive/pull/28) · stacked on [#27](https://github.com/chiduso-sh/wsh-alive/pull/27) (mockup: `docs/design/reference/Contact.html`)

## The problem

Contact was a sage box with the address and a clay "Write to us" button, and a line about data removal under it. On phones the long address broke awkwardly, and there was no way to grab the address without opening a mail app.

## What changes for you

- **Header.** "Say hello, *we read everything.*" at full display size, with the existing intro line.
- **Email panel.** A forest panel with the address set large in Fraunces (it wraps anywhere on phones instead of overflowing), a sprout **Write to us** button, and **Copy address**, which copies it and shows "Copied" for 2 seconds.
- **Data removal note.** The same text as before, now in its own sage card next to the panel.
- **Ask card.** "Quick question about an article? Ask WSH, the journal's assistant." It opens the chat with an empty message box.

## Decisions and why

- **One `CopyButton`.** The article's Copy link and this Copy address now share `components/CopyButton.tsx`: the same 2-second "Copied", and the same hidden `role="status"` line so screen readers hear "Email address copied". `text` can be a function, so Copy link still reads the page URL at click time. In React terms, it's the same component with different props instead of two copies of the timer logic.
- **The Ask card is a button, not a link.** It doesn't go anywhere: it fires the same `wsh:open-chat` event as the article's Ask buttons and has `aria-haspopup="dialog"`, so assistive tech knows a panel opens.
- **A blocked clipboard fails quietly.** If the browser refuses clipboard access, nothing breaks: the address is still on screen to select, and Write to us still works.
- **The address stays in one place.** `CONTACT_EMAIL` is still the page's own constant. The redesign only moved where it's shown.

## Tests

- Lint, typecheck and the production build pass.
- In the production build with the clipboard stubbed: Copy address writes exactly the address shown on the page, the button reads "Copied" and the status line "Email address copied", and both reset after 2 seconds. The Ask card opens the chat with an empty box. At 1440 the panel and the two cards sit side by side; at 390 they stack, the buttons go full width, and nothing scrolls sideways.

## Not in this PR

- A contact form. The mockup keeps email only, which needs no server route or spam handling.
