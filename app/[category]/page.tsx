import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleCard from "@/components/ArticleCard";
import EmptyState from "@/components/EmptyState";
import Icon from "@/components/Icon";
import NewsletterCta from "@/components/NewsletterCta";
import PillarCard from "@/components/PillarCard";
import { Badge, SectionHeader } from "@/components/ui";
import { DEFAULT_ART, type ArtName } from "@/lib/art";
import { CATEGORIES, CATEGORY_SLUGS, isCategory, pillarNumber } from "@/lib/categories";
import { articleCount } from "@/lib/format";
import { categoryCounts, getAllPosts } from "@/lib/posts";

type Props = { params: Promise<{ category: string }> };

// One page per category (/workouts, /nutrition, ...). Any other top-level
// path that isn't its own route is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORY_SLUGS.map(category => ({ category }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  return isCategory(category) ? { title: CATEGORIES[category].label } : {};
}

// Calmer cover motifs, for the "In the meantime" reads on an empty pillar.
const QUIET_ART: ArtName[] = ["waves", "sunrise", "breath"];

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  if (!isCategory(category)) notFound();

  const { label, icon } = CATEGORIES[category];
  const posts = getAllPosts(category);
  const counts = categoryCounts();
  const others = CATEGORY_SLUGS.filter(slug => slug !== category);
  const empty = posts.length === 0;

  const all = empty ? getAllPosts() : [];
  const quiet = all.filter(p => QUIET_ART.includes(p.art ?? DEFAULT_ART[p.category]));
  const meantime = (quiet.length >= 2 ? quiet : all).slice(0, 2);

  return (
    <>
      <section className="on-dark bg-forest text-on-dark">
        <div className="wrap sec flex flex-wrap items-end justify-between gap-10 lg:pt-[72px] lg:pb-[88px]">
          <div className="flex min-w-0 flex-col gap-[22px]">
            <p className="rise m-0 flex items-center gap-3.5 text-[13px] font-semibold uppercase tracking-[0.16em] text-sprout">
              <span className="font-serif text-lg normal-case italic tracking-normal">{pillarNumber(category)}</span>Pillar
            </p>
            <h1 className="rise m-0 font-serif text-[clamp(64px,10vw,156px)] leading-[0.9] font-[350] tracking-[-0.03em]">{label}</h1>
            <div className="rise" style={{ animationDelay: ".2s" }}>
              {empty
                ? <Badge tone="sprout">First essays soon</Badge>
                : <span className="text-[17px] text-on-dark-muted">{articleCount(posts.length)} · newest first</span>}
            </div>
          </div>
          <div className="rise flex size-32 shrink-0 items-center justify-center rounded-full bg-moss text-sprout md:size-[168px]" style={{ animationDelay: ".3s" }}>
            <Icon name={icon} size={84} strokeWidth={1.2} className="sway max-md:size-16" />
          </div>
        </div>
        <nav aria-label="Other pillars" className="wrap flex flex-wrap items-center gap-2.5 pb-10">
          <span className="mr-1.5 text-sm text-on-dark-subtle">Other pillars</span>
          {others.map(slug => (
            <Link key={slug} href={`/${slug}`} className="pill inline-flex h-11 items-center gap-2 rounded-full border border-line-dark px-4 text-sm text-on-dark-nav hover:bg-forest-raised">
              <Icon name={CATEGORIES[slug].icon} size={16} strokeWidth={1.8} />
              {CATEGORIES[slug].label}
            </Link>
          ))}
        </nav>
      </section>

      {empty ? (
        <>
          <section className="wrap sec lg:pt-[88px]">
            <EmptyState label={label} art={DEFAULT_ART[category]} />
          </section>
          {meantime.length > 0 && (
            <section className="wrap flex flex-col gap-9 pb-20 lg:pb-24" aria-label="In the meantime">
              <SectionHeader title="In the meantime" aside={<p className="m-0 text-base text-muted">Two quieter reads from the journal.</p>} />
              <div className="g2">
                {meantime.map(post => <ArticleCard key={post.slug} post={post} variant="grid" />)}
              </div>
            </section>
          )}
        </>
      ) : (
        <>
          <section className="wrap sec lg:pt-[72px]" aria-label={`${label} articles`}>
            <div className="g2">
              {posts.map(post => <ArticleCard key={post.slug} post={post} variant="grid" headingLevel="h2" />)}
            </div>
          </section>
          <section className="wrap flex flex-col gap-9 pb-20 lg:pb-24" aria-label="Explore the other pillars">
            <SectionHeader title="Explore the" italicTail="other pillars" />
            <div className="g3">
              {others.map(slug => <PillarCard key={slug} slug={slug} count={counts[slug]} />)}
            </div>
          </section>
        </>
      )}

      <NewsletterCta />
    </>
  );
}
