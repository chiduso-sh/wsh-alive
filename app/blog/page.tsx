import type { Metadata } from "next";
import ArticleCard from "@/components/ArticleCard";
import FilterChips from "@/components/FilterChips";
import NewsletterCta from "@/components/NewsletterCta";
import { Eyebrow } from "@/components/ui";
import { CATEGORY_SLUGS } from "@/lib/categories";
import { categoryCounts, getAllPosts } from "@/lib/posts";

export const metadata: Metadata = { title: "Journal" };

const NUMBER_WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];

export default function BlogPage() {
  const posts = getAllPosts();
  const counts = categoryCounts();
  const [latest, ...rest] = posts;
  const n = posts.length;
  const amount = NUMBER_WORDS[n] ?? String(n);
  const pillars = NUMBER_WORDS[CATEGORY_SLUGS.length]?.toLowerCase();

  return (
    <>
      <section className="wrap sec flex flex-col gap-8 lg:pt-[88px] lg:pb-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-[18px]">
            <Eyebrow>All articles</Eyebrow>
            <h1 className="rise m-0 font-serif text-[clamp(56px,7vw,96px)] leading-[0.98] font-[350] tracking-[-0.03em]">
              The WSH Alive <em className="font-light text-moss">Journal</em>
            </h1>
          </div>
          <p className="m-0 max-w-[360px] text-base leading-relaxed text-muted">
            {amount} {n === 1 ? "article" : "articles"} across {pillars} pillars, newest first.
          </p>
        </div>
        <FilterChips counts={counts} total={n} />
      </section>

      {latest && (
        <section className="wrap pb-16 lg:pb-[72px]" aria-label="Latest article">
          <ArticleCard post={latest} variant="feature" headingLevel="h2" badge="Latest" className="border-b border-line pb-16 lg:pb-[72px]" />
        </section>
      )}

      {rest.length > 0 && (
        <section className="wrap pb-20 lg:pb-30" aria-label="More articles">
          <div className="g2 x4">
            {rest.map(post => <ArticleCard key={post.slug} post={post} variant="grid" />)}
          </div>
        </section>
      )}

      <NewsletterCta />
    </>
  );
}
