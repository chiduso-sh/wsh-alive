# WSH Alive — Site redesign: design handoff

> **For Claude Code.** This spec describes a visual redesign of the whole WSH Alive site (Next.js 16 App Router, Tailwind CSS v4, MDX via `next-mdx-remote`, EngageAI chat): the homepage, the journal index, the pillar (category) pages, the article template, About, Subscribe (plus its two follow-up states), Contact, Privacy, 404, the chat panel and the mobile menu, each at four breakpoints. The reference mockups are in `reference/` (same folder). Open `reference/index.html` in a browser; every link goes to the matching page, and you can resize the window to see each breakpoint. Treat the mockups as the visual source of truth and this file as the system and component spec. Keep all existing behaviour (routes, MDX loading, newsletter submission, EngageAI) and change only the presentation, unless a section below says otherwise.

---

## 0. Paste-in prompt for the Claude Code session

```
Read docs/design/WSH-Alive-design-handoff.md and open docs/design/reference/index.html (click through
every page, and resize the window through 390 / 834 / 1440 / 1920px).
Before you change anything, map each component in sections 4 and 10 and each page in section 10 to the
existing file that renders it (or say that it is new) and show me that map. Then build it in the order in
section 8, one step per commit, keeping current data-fetching, routes, newsletter logic and the EngageAI
integration.
Put the design tokens in the Tailwind v4 @theme block (section 2), not in hard-coded hex values.
Stop and ask about anything listed in section 9 (open questions) instead of guessing.
```

---

## 1. Overview

**What changes:** the homepage moves from a light, card-based template (cream, sage, Playfair Display + Jost, emoji category icons, placeholder tree images) to an editorial look:

- a **dark forest hero** with a very large serif headline and a soft lime ("sprout") accent;
- a **tree-ring cross-section illustration** in place of the cartoon tree;
- **numbered category "pillars"** with line icons in place of emoji cards;
- **featured reads** laid out as one lead story plus a compact list, with **per-category SVG cover art** instead of the repeated tree placeholder;
- a new **pull-quote band**;
- a **dark newsletter panel**;
- a **footer** with link columns and a large wordmark;
- the EngageAI chat trigger restyled as a labelled **"Ask WSH"** pill;
- **restrained motion**: a one-time hero entrance (the headline rises in and the tree rings draw outward), scroll reveals per section, hover feedback, and one gentle ambient loop (the sprout swaying). Section 5.1 has the details.

**Why:** it's a reading journal, so the page should feel like a magazine cover and get people into articles quickly. The newest article shows in the hero. Dark/light alternation gives the long page a rhythm, and the illustrations carry the brand ("rooted", "lifelong growth") instead of stock-style placeholders.

The new palette and fonts apply site-wide (section 2). Sections 3–5 specify the homepage; **section 10 specifies every other page** and the components only they use, and **section 6 gives the four breakpoints** that every page follows.

**Navigation change:** the header nav becomes Journal · Workouts · Nutrition · Lifestyle · **Mindfulness** · About. *Journal* (`/blog`) and *Mindfulness* (`/mindfulness`) are new links; the current page gets `aria-current="page"` and an underline (sprout on dark headers, clay on light ones).

---

## 2. Design tokens

### 2.1 Tailwind v4 `@theme` (put in `app/globals.css`)

```css
@import "tailwindcss";

@theme {
  /* Colour — grounds */
  --color-forest: #1C2A22;        /* dark ground, primary ink on light */
  --color-forest-raised: #263830; /* surfaces on dark (form card, chat pill) */
  --color-moss: #2E4A3A;          /* cover art bg, icon chips, secondary dark */
  --color-paper: #F4F0E8;         /* page background, text on dark */
  --color-sage-soft: #DDE4D3;     /* pull-quote band, badge bg, nutrition art */
  --color-sand: #E9D9C6;          /* lifestyle/slow-movement art bg */
  --color-wood: #EAD9BC;          /* illustration wood, small art details */

  /* Colour — accents */
  --color-sprout: #D4E08A;        /* PRIMARY ACCENT: CTAs on dark, hero italic, eyebrows on dark */
  --color-clay: #9A4F2C;          /* category labels, numbers, quote mark (on light only) */
  --color-sage: #8FA889;          /* illustration secondary */

  /* Colour — text */
  --color-text-body: #4A564F;     /* long-form excerpts on paper */
  --color-text-muted: #5B6660;    /* meta, counts, helper text on paper */
  --color-on-dark: #F4F0E8;
  --color-on-dark-muted: #C5CEC6; /* hero intro, newsletter copy */
  --color-on-dark-nav: #D3DAD2;   /* nav links, form labels */
  --color-on-dark-subtle: #A9B5AC;/* fine print on dark */
  --color-placeholder: #8E9C93;

  /* Colour — lines */
  --color-line: #CFC8BA;          /* dividers on paper */
  --color-line-dark: #3E5547;     /* borders on dark */

  /* Type */
  --font-serif: var(--font-fraunces), Georgia, serif;
  --font-sans: var(--font-inter), system-ui, sans-serif;

  /* Radius */
  --radius-input: 14px;
  --radius-card: 18px;
  --radius-cover: 24px;
  --radius-panel: 32px;

  /* Shadow */
  --shadow-float: 0 24px 48px rgb(0 0 0 / 0.28);

  /* Motion — see section 5.1 */
  --ease-soft: cubic-bezier(0.2, 0.7, 0.2, 1);   /* entrances, hovers */
  --ease-draw: cubic-bezier(0.4, 0, 0.2, 1);     /* line drawing */
  --animate-rise: rise 0.8s var(--ease-soft) both;
  --animate-grow: grow 1s var(--ease-soft) both;
  --animate-draw: draw 1.4s var(--ease-draw) both;
  --animate-sway: sway 6s ease-in-out 2s infinite;

  @keyframes rise { from { opacity: 0; transform: translateY(24px); } }
  @keyframes grow { from { opacity: 0; transform: scale(0.85); } }
  @keyframes draw { from { stroke-dashoffset: 1; } }
  @keyframes sway { 0%, 100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }
}

/* Scroll reveal: CSS scroll-driven, no JS. Browsers without support just show the content. */
@supports (animation-timeline: view()) {
  .reveal { animation: rise linear both; animation-timeline: view(); animation-range: entry 0% entry 45%; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
}
```

Buttons, pills, badges and the search button use `rounded-full`.

**Optional accent alternatives** (the canvas offers these as tweaks): terracotta `#E8B48C`, mint `#B9D6C2`, gold `#F2D27A`. If the accent should be switchable, use `--color-sprout` everywhere and never hard-code the hex.

### 2.2 Fonts (replace Playfair Display + Jost)

```ts
// app/fonts.ts
import { Fraunces, Inter } from "next/font/google";
export const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--font-fraunces", display: "swap" });
export const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter", display: "swap" });
// <html className={`${fraunces.variable} ${inter.variable}`}> ; body uses font-sans
```

Fraunces is variable: the mockup uses weights 300–400 and relies on `font-optical-sizing: auto`.

### 2.3 Type scale

| Token / role | Font | Size / line-height | Weight | Tracking | Used for |
|---|---|---|---|---|---|
| `display-xl` | Fraunces | `clamp(60px, 8vw, 112px)` / 0.94 | 350 (italic part 300) | -0.03em | Hero H1 |
| `display-lg` | Fraunces | 56px / 1.0–1.05 | 350 | -0.02em | "Featured reads", newsletter H2 |
| `display-md` | Fraunces | 48px / 1.05 | 350 | -0.02em | "Four pillars" H2 |
| `quote` | Fraunces italic | `clamp(34px, 4.4vw, 58px)` / 1.15 | 350 | -0.02em | Pull quote |
| `headline-lg` | Fraunces | 42px / 1.1 | 400 | -0.015em | Lead article title |
| `headline-md` | Fraunces | 34px / 1.2 | 400 | -0.01em | Pillar names |
| `headline-sm` | Fraunces | 26px / 1.2 | 400 | 0 | Compact article titles |
| `title` | Fraunces | 21px / 1.25 | 400 | 0 | Hero "latest" card |
| `wordmark-xl` | Fraunces | `clamp(80px, 15vw, 220px)` / 0.85 | 300 | -0.04em | Footer wordmark |
| `body-lg` | Inter | 20px / 1.55 | 400 | 0 | Hero intro |
| `body` | Inter | 18px / 1.6 | 400 | 0 | Excerpts, newsletter copy |
| `body-sm` | Inter | 15–16px / 1.5 | 400–500 | 0 | Nav, links, buttons |
| `meta` | Inter | 13px | 400 | 0 | Read time · date |
| `eyebrow` | Inter | 12–13px | 600 | 0.12–0.16em, UPPERCASE | Section labels, category labels |

Wherever the mockup uses italics (*Alive*, *Live rooted.*, *one practice.*, *every Sunday.*), the italic run gets a lighter weight (300).

### 2.4 Spacing and layout

- **Container (`.wrap`):** `max-w-[1280px] mx-auto`, side padding 48px on laptop; **1520px max width with 64px padding on XL (≥1600px)**; 32px on tablet; 20px on mobile. A narrow variant (`.wrap.narrow`: 1080px, 1240px on XL) is used for the article, privacy and pull-quote columns.
- **Section vertical rhythm:** 96–120px on laptop/XL, 80px on tablet, 64px on mobile.
- **Gaps:** hero columns 64px; featured columns 56px; pillar grid 24px; stacked text 24–28px; card internals 10–14px.
- **Touch targets:** at least 44px everywhere (search button 44, Subscribe 44, CTAs 56, inputs 52).

---

## 3. Page structure (top to bottom)

1. **Hero section** (`bg-forest`, `text-on-dark`): SiteHeader (dark tone), then a two-column hero (text | illustration with a floating latest-story card), with the ChatLauncher bottom-right.
2. **Pillars** (`bg-paper`): section header, then a 4-up PillarCard grid.
3. **Featured reads** (`bg-paper`): section header with a "View all articles →" link, then a lead ArticleCard (≈7/12 width) and a right column (≈5/12) with three compact ArticleCards (the next three newest posts) and a BrowseAll link.
4. **Pull quote** (`bg-sage-soft`, full bleed): quote glyph, quote text and a source link.
5. **Newsletter** (`bg-paper` outer): a `bg-forest` panel with copy and a benefit list on the left and SubscribeForm on the right.
6. **Footer** (`bg-paper`, `border-t border-line`): brand + link columns, giant wordmark, bottom bar.

---

## 4. Components

Map each one to the existing component before building; most are restyles, a few are new.

| Component | New / restyle | Props | Notes |
|---|---|---|---|
| `SiteHeader` | Restyle | `tone: "dark" \| "light"` | Dark on the homepage (sits inside the hero bg); light on inner pages (forest text on paper, `border-b border-line`). Logo = "WSH" + italic "Alive" (italic in `sprout` on dark, `moss` on light), Fraunces 28px. Nav: Workouts, Nutrition, Lifestyle, **Mindfulness (new link)**, About; Inter 15px, gap 32px. Right: icon-only search button (44px circle, `border-line-dark`) + Subscribe pill (`bg-sprout text-forest`, 600, h-11, px-[22px]). |
| `Hero` | Restyle | `latest: ArticleMeta` | Left column (flex 1 1 520px): eyebrow with 8px sprout dot "Fitness & Wellness Journal"; H1 "Move well. / Eat well. / *Live rooted.*" (three lines via `<br>`; last line italic sprout); intro paragraph `max-w-[470px]`; actions = primary "Explore articles →" (`bg-paper text-forest`, h-14, px-[30px]) + text link "Our philosophy" (1px underline `#6F8576`, pb-1). Padding top 56px, bottom 112px. |
| `RingsIllustration` | **New** (inline SVG component) | — | Tree cross-section: bark circle r250 `#5A3E2B`, wood r236 `wood`, 9 growth rings alternating `#CDB287`/`#B99868` at 1.4–2.4px, a crack path `#8A6A45`, a clay core dot, and a sprout (stem `sage`, one leaf `sprout`, one leaf `sage`) on top. viewBox `0 -60 520 580`, `max-w-[500px]`. `role="img"` + `aria-label`. **Copy the exact SVG from the reference HTML.** |
| `LatestStoryCard` | **New** | `article` | Absolutely placed over the illustration's bottom-left (`left-0 -bottom-2`), w-80, `bg-paper rounded-card shadow-float p-5`. Eyebrow "New · {Category}" in clay, title in Fraunces 21px, meta. Links to the article. Pull the newest post by date. |
| `ChatLauncher` | Restyle of EngageAI trigger | — | Pill: h-12, `bg-forest-raised border border-line-dark text-on-dark`, leaf stroke icon in sprout, label "Ask WSH", `shadow-[0_12px_32px_rgb(28_42_34/0.3)]`. **Floats over the whole page:** `fixed bottom-7 right-8 z-50`, rendered once in the root layout (not inside the hero), so it stays reachable on every section and on every page. `aria-label="Ask WSH, open the AI chat"`. The footer's bottom padding is 112px so the pill never covers the last row of footer text when scrolled to the bottom; on mobile use `bottom-5 right-5`. (The mockup uses a sticky zero-height wrapper to imitate `fixed` inside the canvas; in production use plain `fixed`.) See open question 9.4. |
| `SectionHeader` | **New** (shared) | `title`, `italicTail?`, `aside?` (text or link) | Flex row, wrap, `items-end justify-between gap-4`. The title can end in an italic run ("Four pillars, *one practice.*"). |
| `PillarCard` | Replaces emoji category cards | `index`, `name`, `href`, `count`, `icon` | `border-t-[1.5px] border-forest pt-6 pb-2`, column gap 14px. Row 1: italic clay number "01" + 28px line icon (stroke `moss`, 1.6). Row 2: name (`headline-md`). Row 3: "2 articles" / "1 article" (singular/plural) in muted 14px; **if count is 0 → Badge "First essays soon"** instead. Grid: `repeat(auto-fit, minmax(240px, 1fr))`. |
| `Icon` set | **New** | `name` | Inline stroke SVGs (24 viewBox, round caps): dumbbell, bowl+leaf, sun, waves, arrow-right, search, leaf. No emoji anywhere. Take the paths from the reference HTML. (`lucide-react` is fine as a substitute if it's already a dependency.) |
| `ArticleCard` | Restyle | `variant: "lead" \| "compact"`, `article` | **lead:** CategoryArt cover (`aspect-[16/10] rounded-cover`), then meta row (category eyebrow in clay + "7 min read · 22 Dec 2026"), title `headline-lg`, excerpt `body` in `text-body` `max-w-[620px]`. **compact:** row with a 148×148 `rounded-card` CategoryArt thumbnail + column (eyebrow, `headline-sm` title, meta); 32px vertical padding, `border-t border-line` between items (none on the first). The whole card is one `<a>`. |
| `CategoryArt` | **New** | `category`, `size: "cover" \| "thumb"`, `image?` | Replaces the placeholder tree. Workouts → moss bg + barbell plates (sprout / sage / wood); Nutrition → sage-soft bg + moss bowl with three dots; Lifestyle/slow movement → sand bg + clay sun + two waves. Mindfulness: none drawn yet (open question 9.5). **If the post's frontmatter has a cover image, render the image instead.** Decorative → `aria-hidden`. |
| `BrowseAllLink` | **New** | `href` | `rounded-card border border-dashed border-[#A8A091] px-6 py-[22px]`, text "Browse every article in the journal" + arrow, `text-body`. |
| `PullQuote` | **New** | `quote`, `article` | Full-bleed `bg-sage-soft`; inner `max-w-[1080px] py-28`. Clay quote glyph (48×36 SVG), quote in the `quote` style, source line "**From the journal** — {title}" linking to the post (moss, 15px). |
| `NewsletterPanel` | Restyle | — | Outer section `py-30`; panel `bg-forest rounded-panel p-[72px]`, flex wrap, gap 64px. Left (flex 1 1 440px): eyebrow (sprout), H2 "Grounded in your inbox, *every Sunday.*", lead "No noise, no fads. Just one thoughtful email a week:", then a benefit list (32px moss circle with sprout icon + label): "A workout tip", "A seasonal recipe", "Something good to carry into your week". |
| `SubscribeForm` | Restyle (keep logic) | existing | Card `bg-forest-raised rounded-[24px] p-9`, gap 18px. Visible `<label>`s "Your name" / "Email address" (14px, `on-dark-nav`); inputs h-13 `rounded-input bg-forest border-line-dark text-on-dark px-[18px]`, placeholders `placeholder`. Submit = full-width `bg-sprout text-forest` h-14 pill "Join the community". Fine print centred, 13px `on-dark-subtle`. **Keep the existing hidden honeypot field and the submission logic as they are.** |
| `SiteFooter` | Restyle | — | Top row: brand (wordmark 28px + tagline "Move well. Eat well. Live rooted.") and three link columns with eyebrow headings: **Read** (Workouts, Nutrition, Lifestyle, Mindfulness), **Journal** (About, Contact, Privacy), **Follow** (Instagram, Newsletter → /subscribe). Then the giant wordmark (`wordmark-xl`, `aria-hidden`). Bottom bar `border-t border-line pt-6`, 13px muted: "© 2026 WSH Alive" (compute the year) + disclaimer (open question 9.3). |
| Primitives | **New** | — | `Eyebrow`, `Badge` (`bg-sage-soft text-moss`, 12px 600 uppercase, `px-2.5 py-[5px] rounded-full`), `Button` variants `sprout`, `paper`, `ghost-dark` (icon), `TextLink` (underlined). |

### 4.1 Data and utility changes

- **Date format:** show `22 Dec 2026`, not `2026-12-22`: `new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" })`. Meta string = `${readTime} min read · ${date}`.
- **Category counts:** pillars need the post count per category, including zero.
- **Latest story:** newest post by frontmatter date (the hero card).
- **Featured:** the first featured post (or the newest) → lead; the next two → compact.
- **Pull quote:** add an optional `pullQuote` string to MDX frontmatter. The homepage uses it from the lead/latest article; hide the section if there isn't one. For now: `rep-ranges-why-heavy-still-matters` → "The muscle is only part of what you're training. Tendons and bone keep a different scorecard."

---

## 5. States and interactions

| Element | State | Behaviour |
|---|---|---|
| All links/buttons | Hover | See the hover rows in 5.1. Pills: sprout → `#C6D477`, paper → `#E9E3D6`. Text links: underline colour → current text colour. |
| All interactive | Focus-visible | 2px outline, offset 3px: `sprout` on dark grounds, `forest` on light. Never remove outlines. |
| Nav link | Current page | `aria-current="page"` + a 1px underline in the accent (sprout on dark, clay on light). |
| PillarCard | Hover | See 5.1. |
| SubscribeForm | Submitting | Button disabled, label "Joining…", `aria-busy="true"`. |
| SubscribeForm | Success | Replace the form with a confirmation inside the same card: "Check your inbox — we've sent a confirmation link." Announce it with `role="status"`. |
| SubscribeForm | Error | Field border `#E8B48C`, a message under the field in `#F2C9A8` (13px), linked with `aria-describedby`; focus moves to the first invalid field. |
| Inputs | Focus | Border → sprout, plus a 3px `rgb(212 224 138 / .25)` ring. |
| ChatLauncher | Open | Whatever EngageAI's panel does; the pill gets `aria-expanded`. |
| Search button | Click | Not specified; see open question 9.1. |

### 5.1 Motion

**Principle:** calm, not busy. There are three layers. (1) A short choreographed **hero entrance** on first load (about 2 seconds, then everything is still). (2) Gentle **scroll reveals**, each section rising in once. (3) Responsive **hover feedback**. Exactly **one ambient loop** runs: the sprout leaves swaying. Nothing loops, auto-plays, parallaxes or counts up anywhere else. Motion only uses `opacity` and `transform` (plus `stroke-dashoffset` for line drawing), so it stays on the compositor and never shifts layout.

**Hero entrance** (CSS only, runs on mount; delays are from first paint):

| Element | Animation | Duration | Delay | Easing |
|---|---|---|---|---|
| Eyebrow | `rise` (fade + 24px up) | 800ms | 0 | `--ease-soft` |
| H1 line 1 / 2 / 3 ("Move well." / "Eat well." / "*Live rooted.*") | `rise`, each line its own `display:block` span | 800ms | 100 / 220 / 340ms | `--ease-soft` |
| Intro paragraph | `rise` | 800ms | 500ms | `--ease-soft` |
| CTA row | `rise` | 800ms | 620ms | `--ease-soft` |
| Bark + wood discs | `grow` (fade + scale 0.85 → 1) | 1000ms | 0 / 100ms | `--ease-soft` |
| Core dot | `grow` | 1000ms | 300ms | `--ease-soft` |
| Growth rings (inner → outer, 9 rings) | `draw` (`pathLength="1"`, `stroke-dasharray:1`) | 1400ms | 350ms + 90ms × ring index | `--ease-draw` |
| Crack line | `draw` | 1400ms | 1250ms | `--ease-draw` |
| LatestStoryCard | `rise` | 800ms | 1100ms | `--ease-soft` |
| Sprout (stem + leaves) | `rise`, then the `sway` loop on an inner `<g>` (±4°, pivot at the stem base: `transform-box: fill-box; transform-origin: 50% 100%`) | 800ms; sway 6s infinite | 1500ms; sway starts at 2s | `--ease-soft`; sway `ease-in-out` |
| ChatLauncher | `rise` | 800ms | 1800ms | `--ease-soft` |

Play the hero entrance **once per session** (e.g. a `sessionStorage` flag that adds a `.no-intro` class on later visits), so returning to the homepage doesn't replay it.

**Scroll reveals** (`.reveal`, scroll-driven CSS: `rise` mapped to `animation-range: entry 0% entry 45%`, i.e. finished by the time the element is ~45% into the viewport): section headers, each PillarCard, the lead ArticleCard, each compact ArticleCard, BrowseAllLink, the pull-quote text, the newsletter panel and the footer wordmark. Never put reveals on the header, the hero or form fields. Browsers without `animation-timeline` support show the content immediately. Don't add an IntersectionObserver fallback that starts content hidden, because content must never depend on JS to become visible.

**Hover / interaction** (transitions):

| Element | Effect | Duration / easing |
|---|---|---|
| Pills (Subscribe, Explore, Join, Ask WSH) | `translateY(-2px)` + `brightness(1.05)` | 200ms `--ease-soft` |
| Arrow icons inside links/buttons | `translateX(4px)` | 250ms |
| ArticleCard cover/thumbnail art | Scale 1.04 inside an `overflow-hidden` frame | 500ms `--ease-soft` |
| ArticleCard / LatestStoryCard title | Underline appears (`decoration-1 underline-offset-[6px]`) | instant |
| PillarCard | Top rule thickens to 3px via `box-shadow: inset 0 3px 0 var(--color-forest)` (no layout shift); icon nudges 4px right | 250ms |
| PillarCard text | The number, name and count all slide 8px right together (`translateX`). The name switches to **Fraunces italic** in `moss`, with tracking tightened to -0.02em. The number goes clay → `forest`; the count goes muted → `forest`. A "→" fades and slides in after the count (opacity 0 → 1, `translateX(-6px)` → 0; `aria-hidden`). The Mindfulness badge slides with the rest. | 350ms `--ease-soft` (colours 250ms) |
| Nav links (dark header) | Colour `on-dark-nav` → `on-dark` | 200ms |
| Inputs | Border → sprout + 3px soft ring | 150ms |
| SiteHeader on scroll (production only) | After 80px of scroll the header becomes `sticky`, its background goes to `forest/90` with `backdrop-blur-md`, and its height goes from 100px to 72px. It hides on scroll down and reappears on scroll up (`translateY(-100%)` ↔ 0). | 300ms `--ease-soft` |
| SubscribeForm success | The form fades out (150ms) and the confirmation `rise`s in | 150ms + 800ms |
| Mobile menu | Overlay fades in (200ms); links `rise` with a 40ms stagger | 200ms + 800ms |

**Rules**
- `prefers-reduced-motion: reduce` turns off all animation and transitions (block in 2.1). Everything must look finished in its own style: keyframes define only the `from` state, so with motion off nothing is stuck hidden.
- The sway loop must also stop under reduced motion (covered by the same block).
- No motion library is needed. If one is already in the project, it's fine for the header scroll behaviour and the mobile menu, but keep the hero and reveals in CSS so they work before hydration.
- Page-to-page transitions are optional and out of scope for now; see open question 9.7.

---

## 6. Responsive behaviour

Every page is designed and checked at four sizes. On the canvas each has its own page (Mobile · 390, Tablet · 834, Laptop · 1440, XL · 1920), and none of them scrolls sideways at any size. Build mobile-first with these breakpoints, which line up with Tailwind's `md` (768) and `lg` (1024) plus one custom XL breakpoint:

```css
@theme { --breakpoint-xl: 1600px; }   /* replaces Tailwind's default 1280 xl for this project */
```

| Breakpoint | Width | Rules (all pages) |
|---|---|---|
| **Mobile** | < 768px (designed at 390) | Container padding 20px; section padding 64px. Header: logo + search + **menu button** (Subscribe moves into the menu). All grids go to one column. Every button in a CTA row goes full-width and stacks (`m-stack` / `m-full`). Dark panels: padding 32px 24px, radius 24px. Compact article thumbnails 96×96. LatestStoryCard drops out of absolute positioning and sits under the illustration. Article/privacy prose 17px, and the table of contents becomes an "On this page" disclosure (`<details>`). The chat panel becomes a full-screen sheet. |
| **Tablet** | 768–1023px (designed at 834) | Container padding 32px; section padding 80px. Header: logo + search + Subscribe + **menu button** (nav links hide). `g4` and `g3` grids go to 2 columns; the third "Keep reading" card hides. Hero, featured, newsletter, subscribe and contact rows stack (flex-wrap basis rules do this). TOC becomes the disclosure. The chat panel floats as on laptop (420px wide). |
| **Laptop** | 1024–1599px (designed at 1440) | As drawn: full nav, 1280px container, sticky TOC beside the article, chat panel 420×680 floating bottom-right. |
| **XL** | ≥ 1600px (designed at 1920) | Container 1520px with 64px padding (narrow column 1240px). Journal grid goes to **4 across** (`g2.x4`); hero H1 reaches its 128px clamp ceiling; key body paragraphs step up to 21px (`x-big`). Everything else keeps the laptop layout with more breathing room, so nothing stretches past a comfortable line length (prose stays ≤ 700px). |

Grid utilities used throughout: `g4` = 4 → 2 → 1 columns, `g3` = 3 → 2 → 1, `g2` = 2 → 2 → 1 (with `x4` going to 4 at XL). Type scales fluidly with `clamp()`, so headings need no per-breakpoint overrides.

---

## 7. Accessibility

- **Contrast:** checked pairs, all ≥ 4.5:1: sprout on forest; paper on forest; `on-dark-muted`/`on-dark-subtle` on forest; clay `#9A4F2C`, muted `#5B6660` and body `#4A564F` on paper; forest on sage-soft; moss on sage-soft. **Don't put clay on dark grounds or sprout on paper:** both fail.
- **Landmarks:** `<header>` with `<nav aria-label="Main">`, `<main>` wrapping the sections, `<footer>`. Exactly one `<h1>` (hero). Section titles are `<h2>`, article titles `<h3>`.
- **Icon-only buttons:** `aria-label="Search articles"` on search, `aria-label="Open menu"` + `aria-expanded` on the mobile menu.
- **SVG:** RingsIllustration `role="img" aria-label="A tree trunk cross-section with growth rings and a small sprout on top"`; CategoryArt, icons, the quote glyph and the giant footer wordmark get `aria-hidden="true"`.
- **Cards:** each card is a single `<a>` whose accessible name is the title (put the category/meta after the title in the DOM, or use `aria-labelledby` on the title).
- **Focus order:** logo → nav → search → Subscribe → hero CTAs → latest card → pillars → featured → quote link → form → footer. The ChatLauncher should come last in the DOM even though it's fixed.
- **Motion:** everything in 5.1 switches off under `prefers-reduced-motion: reduce`, and no content is hidden while waiting for an animation or for JS.

---

## 8. Implementation order (one commit each)

1. **Tokens + fonts:** add the `@theme` block, swap to Fraunces/Inter via `next/font`, and replace hard-coded colours across the site. *Check:* inner pages still render and read well on paper.
2. **Primitives:** Eyebrow, Badge, Button, TextLink, Icon set.
3. **SiteHeader + SiteFooter** (both tones, mobile menu).
4. **Hero** + RingsIllustration + LatestStoryCard + date utility.
5. **Pillars:** category counts, PillarCard, zero-state badge.
6. **Featured reads:** ArticleCard lead/compact, CategoryArt with image fallback, BrowseAllLink.
7. **PullQuote:** frontmatter field and conditional section.
8. **Newsletter:** NewsletterPanel + SubscribeForm restyle with all states; logic untouched.
9. **ChatLauncher:** restyle the EngageAI trigger.
10. **Motion (5.1):** hero entrance (once per session), scroll reveals, hover transitions, header scroll behaviour. *Check:* with reduced motion turned on in the OS, the page looks identical to the finished state.
11. **Journal index + pillar pages** (10.1–10.3): FilterChips, CategoryHero, empty state.
12. **Article template** (10.4): ArticleHeader, ReadingProgress, TableOfContents (sticky + disclosure), MDX component map (DOI pill, StatCallout, PullBlockquote, NumberedSteps, Footnote), AskCard, Keep reading.
13. **About, Subscribe (+ sent / confirmed states), Contact, Privacy, 404** (10.5–10.9).
14. **Chat panel + mobile menu** (10.10–10.11).
15. **Polish pass:** focus states, responsive checks at **390 / 834 / 1440 / 1920** on every page (section 6), Lighthouse accessibility ≥ 95, no layout shift from fonts (`display: swap` + `next/font`).

**Done when:** every page matches its file in `reference/` at all four widths; no page scrolls sideways at any width from 360 to 2560px; no emoji remain in the UI; every route and form still works; there are no hard-coded hex values outside `globals.css` and the SVG art components.

---

## 9. Open questions (ask; don't guess)

1. **Search:** the header has a search button. Is there a search feature to wire it to? If not, hide the button for now.
2. **Mobile menu:** now designed (10.11). Confirm the overlay approach before building.
3. **New copy (needs the owner's approval):** "Four pillars, *one practice.*" / "Browse the journal by what you're working on." / footer "A wellness journal — not medical advice." / "First essays soon" / "Browse every article in the journal" / journal intro "Five articles across four pillars, newest first." (make the numbers dynamic) / "Explore the *other pillars*" / Mindfulness empty-state CTA text / "In the meantime — Two quieter reads from the journal." / article meta "Research-led" / "Got a question about this article? Ask WSH, the journal's assistant. It answers from what we've published." / About: "What we believe", "Our editorial test" / Subscribe benefit sub-labels and the "How it works" steps (taken from the privacy page) / the Sent and Confirmed state copy / Contact "Quick question about an article?". Everything else is the site's existing copy.
8. **Assistant claim:** the article AskCard says the assistant "answers from what we've published". Only keep that line if EngageAI really is grounded in the journal's articles; otherwise change it to "Ask WSH, the journal's assistant."
9. **Subscribe routes:** where does the confirmation link land today? The design adds `/subscribe/sent` (after submitting the form) and `/subscribe/confirmed` (after clicking the email link). If they're one page with states, render them as states of `/subscribe` instead.
10. **Copy link / Copy address buttons:** use `navigator.clipboard.writeText` with a "Copied" confirmation (`role="status"`) for 2 seconds.
4. **EngageAI launcher:** can the SDK use a custom trigger element, or only theme its own? If neither, match the colours as closely as the SDK allows and note the gap.
5. **Mindfulness art:** no CategoryArt is drawn yet. A suggested motif: concentric breath circles in sage on sage-soft.
6. **Cover images:** do any posts have real cover images in frontmatter? If yes, CategoryArt is only the fallback.
7. **Page transitions:** a soft cross-fade between routes would suit the site. Check what the project's Next.js version supports (React `<ViewTransition>` / Next's view-transition option) before proposing one, and ask first.

---

## 10. All pages

Every page uses the shared SiteHeader, SiteFooter and ChatLauncher. The **light header** (paper background, `border-b border-line`, forest Subscribe pill) is used on all inner pages. The **dark header** (inside a forest band, sprout Subscribe pill) is used on Home, the pillar pages and Subscribe. Reference file names are in brackets.

### 10.1 Journal index — `/blog` [`reference/Journal.html`]
1. **Page head** (`py-[88px_48px]`): eyebrow "All articles" (clay) · H1 "The WSH Alive *Journal*" (`clamp(56px, 7vw, 96px)`, italic run in moss) · a short intro on the right (muted, max 360px) · **FilterChips**.
2. **Latest** (the newest post): a horizontal card with art (flex 7) and text (flex 5), a "Latest" badge, meta, title `clamp(30px, 3.4vw, 46px)`, the deck and "Read the article →". Bottom border separates it from the grid.
3. **Grid** of the remaining posts: `g2 x4` (2 columns → 4 at XL → 1 on mobile), cards = CategoryArt 4:3 + eyebrow/meta + title 28px + deck 16px.
4. NewsletterBand → footer.

**FilterChips** (new): a row of 44px pill links, "All 5 · Workouts 2 · Nutrition 2 · Lifestyle 1 · Mindfulness soon" (the counts are live). The active chip is forest with paper text and `aria-current="page"`; the others are outlined in `line` and get a `sage-soft` hover. The chips **link to the pillar routes** rather than filtering in place (the pillar pages are the filtered views); "All" is `/blog`. Wrap the row in `<nav aria-label="Filter by pillar">`. It wraps onto two lines on mobile.

### 10.2 Pillar page — `/workouts`, `/nutrition`, `/lifestyle` [`reference/Category.html`]
One template for every pillar with posts.
1. **CategoryHero** (new, forest band, dark header inside): "01 Pillar" (italic numeral + eyebrow, sprout) · H1 = pillar name `clamp(64px, 10vw, 156px)`, line-height 0.9 · count line "2 articles · newest first" (on-dark-muted) · on the right, a 168px moss circle holding the pillar icon at 84px in sprout (it sways gently; reduced motion turns this off) · below, "Other pillars" chips (outline-dark pills with small icons) linking to the other three pillars.
2. **Posts:** `g2` grid of ArticleCards (title 32px).
3. "Explore the *other pillars*": PillarCards for the other three in a `g3` grid.
4. NewsletterBand → footer.

### 10.3 Pillar with no posts — `/mindfulness` [`reference/CategoryEmpty.html`]
Same CategoryHero, with the count line replaced by a sprout "First essays soon" badge. Then an **EmptyState** panel (`sage-soft`, radius 32, padding 56 → 32/24 on mobile): breath-circles CategoryArt (1:1, max 420px) + H2 "No articles yet — *check back soon.*" (the existing copy) + one paragraph + a CTA row: "Join the weekly letter →" (forest) and "Browse the journal" (text link). Then "In the meantime": two related posts (Lifestyle first). No newsletter band, because the empty state already is one. Render this layout automatically for **any** pillar whose count is 0.

### 10.4 Article — `/blog/[slug]` [`reference/Article.html`]
1. **ReadingProgress** (new): a 4px `sticky top-0 z-40` bar (`sage-soft` track, `moss` fill) above the header. The fill is `transform: scaleX(progress)` driven by `animation-timeline: scroll(root)` (CSS only). Browsers without support show no fill; don't add a JS fallback.
2. **ArticleHeader** (narrow column): "← Back to journal" (muted 14px) · category badge (sage-soft/moss) · H1 `clamp(40px, 5.6vw, 76px)`, max 980px · deck `clamp(18px, 1.6vw, 22px)`, max 760px · a meta bar with a top border: "22 Dec 2026 · 7 min read · Research-led" on the left; on the right, a **Copy link** button (outline, link icon) and **Ask about this** (forest pill, leaf icon; opens the chat with the article as context if EngageAI supports it, otherwise just opens it).
3. **Cover:** CategoryArt (or the post's cover image) at 21:9, radius 28.
4. **Body:** a flex row with **TableOfContents** (new: 220px, `position: sticky; top: 40px`, links with a 2px left rule, the active section in forest/600 and the rest muted; highlight the active H2 with an IntersectionObserver) and the **prose column** (max 700px, Inter 19px/1.75, colour `#2F3A33`; 17px on mobile). Under 1024px the TOC hides and the same links appear in a `<details>` "On this page" box at the top of the prose.
5. **MDX component map** (map these in `next-mdx-remote`'s `components`; authors keep writing plain MDX):
   - `h2` → Fraunces `clamp(28px, 2.6vw, 34px)`, 56px top margin, `id` slug for the TOC.
   - Links whose text is "DOI" → **DoiPill**: an 11–12px uppercase pill, moss text, 1px `#B9C4B5` border, sage-soft on hover.
   - `<Stat value="+41%">…</Stat>` → **StatCallout**: a forest card, the value in Fraunces 64–88px sprout, the caption in on-dark-muted.
   - `blockquote` → **PullBlockquote**: 3px clay left rule, Fraunces italic `clamp(22px, 2.2vw, 28px)`.
   - `ol` → **NumberedSteps**: each `li` is a card (`#FBF9F4`, 1px line border, radius 18) with a large italic clay numeral.
   - The closing italic research note → **Footnote**: 15px italic muted, with a top border.
6. **AskCard** (new): a sage-soft panel, "Got a question about this article?" + one line + an "Ask WSH" forest button (opens the chat).
7. **Keep reading:** three related posts (same pillar first, then newest) in a `g3` grid; the third hides on tablet.
8. NewsletterBand → footer.

### 10.5 About — `/about` [`reference/About.html`]
1. **Hero** (light header): eyebrow "Our philosophy" · H1 "Wellness is a *lifelong practice.*" `clamp(52px, 7vw, 108px)` · the first paragraph of the existing copy as the lead · on the right, the RingsIllustration on a forest card (radius 32).
2. **Beliefs** (sage-soft band): H2 "We believe fitness is *simple.*" and a `g3` of paper cards built from the existing second paragraph: **01 Move** "Move your body in ways that feel good." / **02 Eat** "Eat food that nourishes you." / **03 Rest** "Sleep. Rest. Repeat." (each with its pillar icon), then a centred italic line "Over years, not weeks."
3. **Editorial test** (forest band): "Will this still make sense in *ten years?*" in Fraunces `clamp(40px, 6vw, 88px)` (italic run in sprout) + the existing third paragraph + a sprout "Read the journal →" button.
4. Footer.

### 10.6 Subscribe — `/subscribe` [`reference/Subscribe.html`], plus two states
1. **Hero** (forest band, dark header): eyebrow · H1 "Grounded in your inbox, *every Sunday.*" `clamp(48px, 6.4vw, 96px)` · the existing lead · three **BenefitRows** (a 40px moss circle with a sprout icon, a Fraunces 22px title and a subtitle, with `line-dark` dividers) · on the right, the **SubscribeForm** card (same component as the homepage; keep the hidden honeypot field).
2. **How it works:** three numbered steps (`g3`; italic clay numeral 56px over 18px text, with a forest top rule) and a sage-soft note about Resend storage with "Read the privacy page →".
3. **Sent state** [`reference/SubscribeSent.html`] after a successful submit: the light header, a centred 120px sage-soft circle with a mail icon, eyebrow "Almost there", H1 "Check your *inbox.*", body text that includes the submitted address, a muted line about spam, and buttons "Back to the journal" (forest) + "Use a different email" (outline, returns to the empty form).
4. **Confirmed state** [`reference/SubscribeConfirmed.html`] where the confirmation link lands: a check icon, eyebrow "Subscribed", H1 "You're *in.*", one line, and buttons "Start reading →" + "Our philosophy". (See open question 9.9 for the routes.)
5. Use **StatePage** (new) for both states: icon circle + eyebrow + H1 + body + action row, centred, `py-[120px_140px]`.

### 10.7 Contact — `/contact` [`reference/Contact.html`]
Eyebrow · H1 "Say hello, *we read everything.*" · the existing lead. Then a flex row: a **ContactCard** (forest, flex 2; "Email" eyebrow, the address in Fraunces `clamp(22px, 2.8vw, 38px)` with `overflow-wrap: anywhere` so it never overflows on mobile, a sprout "Write to us →" mailto button and an outline-dark "Copy address" button) and a side column (flex 1) with a sage-soft "Want your newsletter data removed?" card (the existing copy, linking to Privacy) and a bordered card linking to the assistant.

### 10.8 Privacy — `/privacy` [`reference/Privacy.html`]
Eyebrow · H1 "Your data, *kept simple.*" · "Last updated 18 Dec 2026" (from frontmatter). A **PrivacySummary** panel (sage-soft): the existing intro sentence plus four paper tiles ("No accounts / advertising / analytics / cookies"; `g4`, **2×2 on mobile**). Then the same TOC + prose layout as the article (18px prose), with the existing sections verbatim. The Gemini free-tier sentence becomes a **WarningCallout** (new: `#F6E7DC` background, `#E3C3AD` border, clay triangle icon, text `#4A2A18`). "What we never do" becomes a **NeverList**: bordered rows, each with a 28px forest circle holding a ✕ icon.

### 10.9 404 — `app/not-found.tsx` [`reference/NotFound.html`]
A huge "4◯4" (Fraunces `clamp(140px, 22vw, 300px)`, `aria-hidden`) where the 0 is the RingsIllustration, then the eyebrow "404", H1 "Page not found", the existing line "This page has wandered off the trail.", "Back to home" (forest) and "Browse the journal" (outline), and "Or pick up a pillar" chips.

### 10.10 Chat panel (EngageAI) [`reference/Chat.html`]
The target look for the assistant UI; apply as much as the SDK allows (open question 9.4).
- **Laptop / tablet:** a floating panel `right: 32px; bottom: 28px; width: 420px; height: min(680px, 100% − 56px)`, radius 28, `shadow 0 40px 80px rgb(28 42 34/.35)`, `role="dialog" aria-label="Ask WSH"`. **Mobile:** full-screen sheet with no radius.
- **Header** (forest): a 40px moss avatar with the leaf icon, "Ask WSH" (Fraunces 20) + "Answers from the journal" (12px), and a 44px close button.
- **Notice strip** (`#F6E7DC`, 12px): "Chats are sent to Google's Gemini and may be reviewed. Please don't share health or contact details. Privacy". This is required by the privacy page; keep it always visible.
- **Messages:** user bubbles are forest with paper text, radius `18 18 4 18`, right-aligned; assistant bubbles are `#FBF9F4` with a line border, radius `18 18 18 4`. **Source cards** link to cited articles (56px art thumb + eyebrow + title). The **approval card** for subscribing (moss border, sage-soft background, "Approve" forest / "Not now" outline) matches the privacy promise that the assistant asks first.
- **Suggestion chips** (a horizontally scrollable row) and an input row (a 48px pill input with a hidden label, and a 48px forest send button with a sprout arrow).
- Opening animates with `rise`; Escape closes; focus moves into the panel on open and returns to the launcher on close.

### 10.11 Mobile / tablet menu [`reference/Menu.html`]
Opened by the header's menu button below 1024px. A full-screen forest overlay (`role="dialog" aria-label="Menu"`): logo + a 44px close button; the six nav links in Fraunces `clamp(32px, 6vw, 48px)` with arrows and `line-dark` dividers, rising in with a 40ms stagger; at the bottom a full-width sprout "Join the weekly letter →" button and small links (Contact, Privacy, Instagram). Lock body scroll while it's open, trap focus, close on Escape and on route change, and set `aria-expanded` on the menu button.

### 10.12 New components (summary)
| Component | Used on | Notes |
|---|---|---|
| `FilterChips` | Journal | Links, not client filtering; live counts |
| `CategoryHero` | Pillar pages | Prop `count` (0 → "First essays soon" badge) |
| `EmptyState` | Pillar with 0 posts | Reusable for search with no results later |
| `ReadingProgress` | Article | CSS scroll-driven, no JS |
| `TableOfContents` | Article, Privacy | Sticky ≥1024px, `<details>` below |
| `DoiPill`, `StatCallout`, `PullBlockquote`, `NumberedSteps`, `Footnote` | Article (MDX map) | Authors write plain MDX |
| `AskCard` | Article | Opens the chat |
| `BenefitRow` | Subscribe | Icon + title + subtitle |
| `StatePage` | Subscribe sent/confirmed (and future success/error pages) | Icon circle + eyebrow + H1 + body + actions |
| `ContactCard` | Contact | Copy button with a "Copied" status |
| `PrivacySummary`, `WarningCallout`, `NeverList` | Privacy | |
| `ChatPanel` | Global | EngageAI skin |
| `MobileMenu` | Global < 1024px | Focus trap, scroll lock |
