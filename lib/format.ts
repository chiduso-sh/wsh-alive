// Display helpers shared by cards, article headers and the hero. Client-safe.

const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

// "2026-12-22" → "22 Dec 2026". Dates are calendar days, so format in UTC to
// avoid a visitor's time zone shifting them by one.
export function formatDate(iso: string) {
  return DATE.format(new Date(iso));
}

// "7 min read · 22 Dec 2026"
export function postMeta(post: { readTime: string; date: string }) {
  return `${post.readTime} · ${formatDate(post.date)}`;
}

// "1 article", "2 articles"
export function articleCount(n: number) {
  return `${n} article${n === 1 ? "" : "s"}`;
}
