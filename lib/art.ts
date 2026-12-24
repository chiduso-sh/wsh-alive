import type { Category } from "@/lib/categories";

// The cover illustrations drawn in components/CategoryArt.tsx. Client-safe.
export const ART_NAMES = ["barbell", "bowl", "plate", "waves", "sunrise", "breath"] as const;
export type ArtName = (typeof ART_NAMES)[number];

export const DEFAULT_ART: Record<Category, ArtName> = {
  workouts: "barbell",
  nutrition: "bowl",
  lifestyle: "sunrise",
  mindfulness: "breath",
};
