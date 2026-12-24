import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { headings, nodeText, slugify } from "@/lib/toc";
import { getAllPosts, getPostBySlug } from "@/lib/posts";

describe("slugify", () => {
  it("drops apostrophes, dashes and accents", () => {
    expect(slugify("Growing isn't free — and light reps cost more")).toBe("growing-isnt-free-and-light-reps-cost-more");
    expect(slugify("Café au lait: 5. Walnuts")).toBe("cafe-au-lait-5-walnuts");
  });
});

describe("headings", () => {
  it("reads ## headings, strips inline Markdown and skips code fences", () => {
    const md = "## The *comforting* half-truth\ntext\n```\n## not a heading\n```\n### Sub\n## [Linked](https://x.y) title\n";
    expect(headings(md)).toEqual([
      { id: "the-comforting-half-truth", text: "The comforting half-truth" },
      { id: "linked-title", text: "Linked title" },
    ]);
  });

  it("gives every real post unique section ids", () => {
    for (const { slug } of getAllPosts()) {
      const ids = headings(getPostBySlug(slug)!.content).map(h => h.id);
      expect(new Set(ids).size, slug).toBe(ids.length);
      expect(ids.every(Boolean), slug).toBe(true);
    }
  });
});

describe("nodeText", () => {
  it("matches the Markdown text for a heading with emphasis", () => {
    const node = ["The ", createElement("em", null, "comforting"), " half-truth"];
    expect(slugify(nodeText(node))).toBe(headings("## The *comforting* half-truth")[0].id);
  });
});
