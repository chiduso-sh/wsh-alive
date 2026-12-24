import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { z } from "zod";
import { CATEGORY_SLUGS, type Category } from "@/lib/categories";
import { ART_NAMES } from "@/lib/art";

const postsDir = path.join(process.cwd(), "content/posts");

// Lowercase words joined by single hyphens. Slugs arrive from the URL, so
// anything else (dots, slashes, backslashes, encoded characters) is rejected
// before it gets near the filesystem.
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const frontmatter = z.object({
  title: z.string().min(1),
  excerpt: z.string().min(1),
  category: z.enum(CATEGORY_SLUGS),
  // YAML turns an unquoted 2026-04-22 into a Date; keep it as the same string.
  date: z.preprocess(
    d => (d instanceof Date ? d.toISOString().slice(0, 10) : d),
    z.string().refine(d => !Number.isNaN(Date.parse(d)), "must be a date, e.g. 2026-04-22"),
  ),
  readTime: z.string().min(1),
  coverImage: z.string().optional(),
  // Cover illustration when there's no image (components/CategoryArt.tsx);
  // defaults to the category's own art.
  art: z.enum(ART_NAMES).optional(),
  // A line the homepage can set as its pull quote.
  pullQuote: z.string().min(1).optional(),
});

export type PostMeta = z.infer<typeof frontmatter> & { slug: string };

function isValidSlug(slug: string) {
  return SLUG.test(slug);
}

// Fails the build with the file name, rather than rendering a broken post.
// `dir` defaults to the posts directory; tests pass a temp dir to exercise bad
// frontmatter without adding fixtures to the real content folder.
function readPost(file: string, dir = postsDir) {
  const slug = file.replace(/\.mdx?$/, "");
  if (!isValidSlug(slug)) throw new Error(`content/posts/${file}: file name must be lowercase words joined by hyphens`);

  const { data, content } = matter(fs.readFileSync(path.join(dir, file), "utf-8"));
  const parsed = frontmatter.safeParse(data);
  if (!parsed.success) {
    const issues = parsed.error.issues.map(i => `${i.path.join(".") || "frontmatter"} ${i.message}`).join("; ");
    throw new Error(`content/posts/${file}: invalid frontmatter: ${issues}`);
  }
  return { meta: { slug, ...parsed.data } satisfies PostMeta, content };
}

export function getAllPosts(categoryFilter?: string, dir = postsDir): PostMeta[] {
  return fs
    .readdirSync(dir)
    .filter(f => f.endsWith(".mdx") || f.endsWith(".md"))
    .map(file => readPost(file, dir).meta)
    .filter(p => !categoryFilter || p.category === categoryFilter)
    // Newest first; posts on the same day keep a stable order by slug.
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date) || a.slug.localeCompare(b.slug));
}

export function getPostBySlug(slug: string, dir = postsDir) {
  if (!isValidSlug(slug)) return null;
  const file = [".mdx", ".md"].map(ext => slug + ext).find(f => fs.existsSync(path.join(dir, f)));
  return file ? readPost(file, dir) : null;
}

// Post count per category, zeros included (the pillar cards need them).
export function categoryCounts(dir = postsDir): Record<Category, number> {
  const counts = Object.fromEntries(CATEGORY_SLUGS.map(c => [c, 0])) as Record<Category, number>;
  for (const post of getAllPosts(undefined, dir)) counts[post.category]++;
  return counts;
}
