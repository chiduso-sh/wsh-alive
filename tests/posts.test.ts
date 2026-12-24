import fs from "fs";
import os from "os";
import path from "path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { categoryCounts, getAllPosts, getPostBySlug } from "@/lib/posts";

// Slugs arrive from the URL, so getPostBySlug must reject anything that isn't a
// plain lowercase-hyphen slug before it touches the filesystem.
describe("getPostBySlug slug guard", () => {
  it("returns null for traversal, backslashes, dots, encoding and case", () => {
    for (const slug of ["../secret", "..\\secret", "a/b", "a.b", "a%2e%2e", "UPPER", "with space", "", "-leading", "trailing-"]) {
      expect(getPostBySlug(slug)).toBeNull();
    }
  });

  it("finds a real post by its slug", () => {
    const posts = getAllPosts();
    expect(posts.length).toBeGreaterThan(0);
    const first = getPostBySlug(posts[0].slug);
    expect(first?.meta.slug).toBe(posts[0].slug);
  });
});

// Bad frontmatter must fail loudly and name the file and field. Fixtures live
// in a temp dir, injected via the `dir` param, so the real content folder stays
// clean.
describe("frontmatter validation", () => {
  let dir: string;
  beforeAll(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "wsh-posts-"));
  });
  afterAll(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  const write = (name: string, body: string) => fs.writeFileSync(path.join(dir, name), body);

  it("accepts a valid post and keeps an unquoted YAML date as a string", () => {
    write(
      "good.md",
      `---\ntitle: A Post\nexcerpt: Hello\ncategory: workouts\ndate: 2026-04-22\nreadTime: 3 min\n---\nBody`,
    );
    const posts = getAllPosts(undefined, dir);
    expect(posts).toHaveLength(1);
    expect(posts[0]).toMatchObject({ slug: "good", title: "A Post", category: "workouts", date: "2026-04-22" });
    expect(typeof posts[0].date).toBe("string");
    fs.rmSync(path.join(dir, "good.md"));
  });

  it("throws naming the file and the missing field", () => {
    write("missing-title.md", `---\nexcerpt: Hello\ncategory: workouts\ndate: 2026-04-22\nreadTime: 3 min\n---\nBody`);
    expect(() => getAllPosts(undefined, dir)).toThrow(/content\/posts\/missing-title\.md: invalid frontmatter.*title/);
    fs.rmSync(path.join(dir, "missing-title.md"));
  });

  it("throws on an unknown category", () => {
    write("bad-cat.md", `---\ntitle: T\nexcerpt: E\ncategory: cardio\ndate: 2026-04-22\nreadTime: 3 min\n---\nBody`);
    expect(() => getAllPosts(undefined, dir)).toThrow(/category/);
    fs.rmSync(path.join(dir, "bad-cat.md"));
  });

  it("throws on an invalid date", () => {
    write("bad-date.md", `---\ntitle: T\nexcerpt: E\ncategory: workouts\ndate: not-a-date\nreadTime: 3 min\n---\nBody`);
    expect(() => getAllPosts(undefined, dir)).toThrow(/date/);
    fs.rmSync(path.join(dir, "bad-date.md"));
  });

  it("filters by category and sorts newest first", () => {
    write("a.md", `---\ntitle: A\nexcerpt: E\ncategory: workouts\ndate: 2026-01-01\nreadTime: 1 min\n---\n`);
    write("b.md", `---\ntitle: B\nexcerpt: E\ncategory: nutrition\ndate: 2026-03-01\nreadTime: 1 min\n---\n`);
    write("c.md", `---\ntitle: C\nexcerpt: E\ncategory: workouts\ndate: 2026-02-01\nreadTime: 1 min\n---\n`);
    expect(getAllPosts(undefined, dir).map(p => p.slug)).toEqual(["b", "c", "a"]);
    expect(getAllPosts("workouts", dir).map(p => p.slug)).toEqual(["c", "a"]);
  });

  it("breaks a date tie by slug and counts posts per category", () => {
    write("aa.md", `---\ntitle: AA\nexcerpt: E\ncategory: lifestyle\ndate: 2026-03-01\nreadTime: 1 min\n---\n`);
    expect(getAllPosts(undefined, dir).map(p => p.slug)).toEqual(["aa", "b", "c", "a"]);
    expect(categoryCounts(dir)).toEqual({ workouts: 2, nutrition: 1, lifestyle: 1, mindfulness: 0 });
    fs.rmSync(path.join(dir, "aa.md"));
  });

  it("accepts a known art motif and a pull quote, and rejects an unknown motif", () => {
    write("art.md", `---\ntitle: T\nexcerpt: E\ncategory: workouts\ndate: 2026-04-22\nreadTime: 1 min\nart: waves\npullQuote: Slow down.\n---\n`);
    expect(getPostBySlug("art", dir)?.meta).toMatchObject({ art: "waves", pullQuote: "Slow down." });
    fs.rmSync(path.join(dir, "art.md"));
    write("bad-art.md", `---\ntitle: T\nexcerpt: E\ncategory: workouts\ndate: 2026-04-22\nreadTime: 1 min\nart: rocket\n---\n`);
    expect(() => getAllPosts(undefined, dir)).toThrow(/art/);
    fs.rmSync(path.join(dir, "bad-art.md"));
  });
});
