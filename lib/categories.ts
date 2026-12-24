// The blog's categories ("pillars"): the one list behind the pillar pages, the
// home page pillars, post labels, the sitemap, frontmatter validation and the
// assistant's tools. Client-safe (no filesystem access).

export const CATEGORY_SLUGS = ["workouts", "nutrition", "lifestyle", "mindfulness"] as const;
export type Category = (typeof CATEGORY_SLUGS)[number];

type CategoryInfo = {
  label: string;
  icon: "dumbbell" | "bowl" | "sun" | "waves"; // components/Icon.tsx names
};

export const CATEGORIES: Record<Category, CategoryInfo> = {
  workouts: { label: "Workouts", icon: "dumbbell" },
  nutrition: { label: "Nutrition", icon: "bowl" },
  lifestyle: { label: "Lifestyle", icon: "sun" },
  mindfulness: { label: "Mindfulness", icon: "waves" },
};

export function isCategory(value: string): value is Category {
  return (CATEGORY_SLUGS as readonly string[]).includes(value);
}

// "01".."04", the pillar's place in the list.
export function pillarNumber(slug: Category) {
  return String(CATEGORY_SLUGS.indexOf(slug) + 1).padStart(2, "0");
}
