# 0020: Redesign the assistant chat

**PR:** [#31](https://github.com/chiduso-sh/wsh-alive/pull/31) · stacked on [#30](https://github.com/chiduso-sh/wsh-alive/pull/30) (mockup: `docs/design/reference/Chat.html`, spec 10.10)

## The problem

The chat was the last part of the site still in the old style: a round moss button with a 🌿 emoji, a small 384px box with "WSH Alive Guide / Powered by Gemini", grey bubbles and tiny "Yes / No" buttons for subscribing. It also had no notice about where chats go. That notice was only on the privacy page.

## What changes for you

- **Launcher.** An "Ask WSH" pill with a sprout leaf, bottom right. It hides while the chat is open.
- **Panel.** A 420 × 680 floating panel on tablet and laptop, rising into place. On phones it's a full-screen sheet.
- **Header.** "Ask WSH" with "The journal's assistant" under it, a **New chat** button once there's a conversation, and a 44px close button.
- **Notice strip, always visible.** "Chats are sent to Google's Gemini and may be reviewed. Please don't share health or contact details." It links to the assistant section of `/privacy`.
- **Bubbles.** Yours are forest; the assistant's are white on a line border.
- **Source cards.** When the assistant lists articles, each one shows the article's cover art as a 56px thumbnail, the pillar and read time, and the title.
- **Approval card.** "Subscribe to the weekly letter?", with the address and name, "Nothing happens until you approve", and **Approve / Not now**.
- **Suggestions.** Three starter questions ("How much protein a day?" and two more) until the first message. Tapping one sends it.
- **No emoji.** They are gone from the greeting and the launcher.

## Decisions and why

- **The subtitle is "The journal's assistant", not the mockup's "Answers from the journal".** The assistant can only list and link articles; it doesn't read their text, so claiming it answers from them would overpromise (default 7 from the handoff).
- **`get_posts` now returns the post's `art`.** This lets the source card show the same motif as the article's cover. It falls back to the pillar's default, like `CategoryArt`. It's a few bytes per post, and it's still data the site already publishes.
- **The launcher unmounts while the panel is open.** On phones the sheet covers it anyway. On desktop the panel sits where the pill was, so the panel's own close button replaces the old ×-toggle.
- **Focus.** Opening focuses the message input. Closing (the × or Escape) moves focus back to the launcher. A ref remembers whether the panel was open, so the first page load doesn't steal focus.
- **The input has a real label.** A visually hidden "Message" `<label>` replaces the `aria-label` "Message the guide", and the placeholder is "Ask about any article…".
- **Nothing about how it talks changed.** The route, tools, approval flow, sessionStorage history and the `wsh:open-chat` event used by "Ask about this" and the Contact card are untouched.

## How it works

The panel is one set of classes that switches at `md`. Below 768px it's `fixed inset-0` with no radius. From `md` up it's pinned to `right-8 bottom-7` with a fixed width, `h-[min(680px,calc(100%-56px))]`, the 28px radius and the panel shadow token. In React terms, it's a media query in place of two components.

## Tests

- Lint, typecheck, the 70 unit tests and the production build pass.
- In the production build, at 1440:
  - The panel renders 420 × 680. Opening focuses the input, the three suggestions show, and Escape closes it and focuses "Ask WSH".
  - A seeded history shows the bubbles, two source cards with art and the approval card. Send is disabled while approval is pending.
- At 390, "Ask about this" opens a full-screen sheet with the draft in the input, and the page doesn't scroll sideways.

## Not in this PR

- Streaming Markdown rendering. Replies are still plain text.
