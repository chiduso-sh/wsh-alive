// Shared by the chat route (tool schemas) and the browser (navigation
// handler). Contains no secrets.

import type { ArtName } from "@/lib/art";

export { CATEGORY_SLUGS as CATEGORIES, type Category } from "@/lib/categories";

export const NAV_PATHS = ["/", "/blog", "/workouts", "/nutrition", "/lifestyle", "/mindfulness", "/about", "/subscribe"] as const;
export type NavPath = (typeof NAV_PATHS)[number];

export function isNavPath(v: unknown): v is NavPath {
  return typeof v === "string" && (NAV_PATHS as readonly string[]).includes(v);
}

// `art` picks the thumbnail in the chat's source cards (the category default when absent).
export type PostSummary = { slug: string; title: string; category: string; readTime: string; excerpt: string; art?: ArtName };
