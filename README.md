# WSH Alive

A calm fitness and wellness journal with an AI guide built in. Articles on workouts, nutrition, lifestyle and mindfulness; a Gemini-powered assistant that finds articles, opens pages and signs visitors up for a double opt-in newsletter.

**Live:** https://wsh-alive.vercel.app

## Features

- **Journal:** Markdown articles in four categories, statically generated. Frontmatter is validated at build time, so a bad post fails the build with the file and field named instead of shipping a broken page.
- **AI assistant:** a chat widget backed by Google Gemini through the Vercel AI SDK. It calls three server-side tools:
  - `get_posts` lists articles (optionally by category) and shows them as cards
  - `navigate_to` opens a page on the site
  - `subscribe_user` starts a newsletter signup, but only after the visitor approves it in the chat
- **Newsletter:** double opt-in through Resend. Signed, expiring confirmation links, a welcome email, and one-click unsubscribe (`List-Unsubscribe` headers). No database: the links themselves carry a signed token.
- **Privacy and contact pages** that describe exactly what the site collects.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Vercel AI SDK v7 + `@ai-sdk/google` · Resend · gray-matter + `next-mdx-remote` · zod · deployed on Vercel

## Getting started

Requires Node.js 20.9 or later.

```bash
npm install
cp .env.local.example .env.local   # then fill in the values
npm run dev                         # http://localhost:3000
```

| Script | What it does |
|---|---|
| `npm run dev` | Dev server. Uses `next dev --webpack`; keep it on webpack. |
| `npm run build` | Production build. Run it before pushing: Vercel builds every push. |
| `npm run start` | Serve the production build. |
| `npm run lint` | ESLint. |

### Environment variables

All are server-only. Never prefix them with `NEXT_PUBLIC_`. Set the same ones in Vercel.

| Variable | Required | Purpose |
|---|---|---|
| `GOOGLE_GENERATIVE_AI_API_KEY` | for the assistant | Gemini API key from Google AI Studio |
| `GEMINI_MODEL` | no | Model id; defaults to `gemini-flash-lite-latest` |
| `RESEND_API_KEY` | for the newsletter | Resend API key |
| `RESEND_FROM` | for real subscribers | Sender on a domain verified in Resend. Without it, mail comes from `onboarding@resend.dev`, which only delivers to your own Resend account |
| `RESEND_SEGMENT_ID` | no | Resend segment that confirmed subscribers join |
| `NEWSLETTER_SECRET` | for the newsletter | 32+ random characters; signs confirm and unsubscribe links |
| `SITE_URL` | no | Origin for email links, the sitemap and robots.txt. Falls back to Vercel's production URL, then `http://localhost:3000` |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | in production | Upstash Redis for rate limits shared across serverless instances. Vercel's Upstash integration sets `KV_REST_API_URL` and `KV_REST_API_TOKEN` instead, which also work. Without them, limits are counted per instance in memory |

## Writing an article

Add `content/posts/<slug>.md`. The file name is the URL slug and must be lowercase words joined by hyphens.

```markdown
---
title: "The slow movement approach"
excerpt: "One or two sentences for cards and search results."
category: workouts        # workouts | nutrition | lifestyle | mindfulness
date: "2026-04-22"
readTime: "8 min read"
coverImage: "/images/slow.jpg"   # optional
art: waves                         # optional cover motif: barbell, bowl, plate, waves, sunrise, breath
pullQuote: "One line for the homepage quote band"   # optional
---

Article body in Markdown.
```

The post appears on the journal, its category page, the home page, the sitemap and the assistant's results after the next build.

Article extras:

- Every `## ` heading gets an anchor and an entry in "On this page" (shown when there are two or more).
- `[DOI](https://doi.org/...)` renders as a small DOI pill; any DOI link also adds "Research-led" to the article's meta line.
- `> ` is a pull quote, and a `1.` list renders as numbered step cards.
- `<Stat value="+41%">What the number measures.</Stat>` is a forest stat callout.
- `<Footnote>Sources and the not-medical-advice line.</Footnote>` closes the article.

## Project layout

```
app/
  page.tsx                 home: hero, pillars, featured reads, pull quote, newsletter
  blog/, blog/[slug]/      journal and article pages
  [category]/              /workouts, /nutrition, /lifestyle, /mindfulness
  about/ privacy/ contact/ subscribe/ unsubscribe/
  api/chat/                assistant endpoint (streams Gemini replies)
  api/subscribe/           newsletter signup, confirm
  api/unsubscribe/         one-click unsubscribe
  sitemap.ts robots.ts
components/                SiteHeader, SiteFooter, ui primitives, Icon, CategoryArt, ArticleCard, PillarCard, NewsletterPanel, SubscribeForm, SubscribeFlow, StatePage, AssistantChat (launcher), ChatPanel
lib/
  posts.ts                 reads and validates content/posts
  categories.ts            the single list of categories (pillars)
  assistant/               system prompt, tool definitions, shared catalog
  newsletter/              validation, signed tokens, Resend calls, email templates
  rate-limit.ts            per-IP and per-address limits (Upstash Redis, memory fallback)
  site.ts                  canonical site origin
content/posts/             the articles
```

## Security notes

- API keys never reach the browser. The chat route validates every message against the tool schemas, caps size and length, and is rate limited per IP.
- Signup is rate limited per IP and per address, has a honeypot field, and never adds anyone to the list until they click the emailed link.
- Logs record failure reasons only, never names, email addresses or chat messages.

## Known limitations

- **Newsletter delivery:** without a verified domain in `RESEND_FROM`, Resend only delivers to the account owner's own address.
- **No automated tests or CI yet.**

## Author

Built by Arinze Chiduso David as a portfolio project.
