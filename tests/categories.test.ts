import { describe, expect, it } from "vitest";
import { CATEGORIES, CATEGORY_SLUGS, isCategory } from "@/lib/categories";
import { NAV_PATHS, isNavPath } from "@/lib/assistant/catalog";

// The category list is the single source of truth behind the category pages,
// the home bar, post tags, the sitemap, frontmatter validation and the
// assistant's tools. These tests pin the places that must stay in step.
describe("categories", () => {
  it("has a style entry for every slug and no extras", () => {
    expect(Object.keys(CATEGORIES).sort()).toEqual([...CATEGORY_SLUGS].sort());
  });

  it("isCategory accepts known slugs and rejects others", () => {
    for (const slug of CATEGORY_SLUGS) expect(isCategory(slug)).toBe(true);
    expect(isCategory("workout")).toBe(false);
    expect(isCategory("")).toBe(false);
    expect(isCategory("Workouts")).toBe(false);
  });

  it("exposes a nav path for every category", () => {
    for (const slug of CATEGORY_SLUGS) {
      expect(NAV_PATHS).toContain(`/${slug}`);
    }
  });

  it("isNavPath guards unknown and non-string input", () => {
    expect(isNavPath("/blog")).toBe(true);
    expect(isNavPath("/does-not-exist")).toBe(false);
    expect(isNavPath(42)).toBe(false);
    expect(isNavPath(null)).toBe(false);
  });
});
