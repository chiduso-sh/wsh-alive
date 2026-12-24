import Link from "next/link";
import ArticleCard from "@/components/ArticleCard";
import Icon from "@/components/Icon";
import IntroFlag from "@/components/IntroFlag";
import NewsletterPanel from "@/components/NewsletterPanel";
import PillarCard from "@/components/PillarCard";
import RingsIllustration from "@/components/RingsIllustration";
import { ButtonLink, Eyebrow, Kicker, SectionHeader } from "@/components/ui";
import { CATEGORIES, CATEGORY_SLUGS } from "@/lib/categories";
import { postMeta } from "@/lib/format";
import { categoryCounts, getAllPosts, type PostMeta } from "@/lib/posts";

export default function Home() {
  const posts = getAllPosts();
  const counts = categoryCounts();
  // The newest post sits in the hero; Featured shows the next four, so no
  // post appears twice.
  const [latest, ...rest] = posts;
  const [lead, ...list] = rest.length ? rest : posts;
  const compact = list.slice(0, 3);
  const quoted = posts.find(p => p.pullQuote);

  return (
    <>
      <Hero latest={latest} />

      <section className="wrap sec flex flex-col gap-10 lg:pt-[104px] lg:pb-6" aria-label="Pillars">
        <SectionHeader
          title="Four pillars,"
          italicTail="one practice."
          aside={<p className="m-0 text-base text-muted">Browse the journal by what you&apos;re working on.</p>}
        />
        <div className="g4">
          {CATEGORY_SLUGS.map(slug => <PillarCard key={slug} slug={slug} count={counts[slug]} />)}
        </div>
      </section>

      {lead && (
        <section className="wrap sec flex flex-col gap-12 lg:pt-24 lg:pb-30" aria-label="Featured reads">
          <SectionHeader
            title="Featured reads"
            aside={
              <Link href="/blog" className="text-link inline-flex items-center gap-2 text-[15px] font-semibold">
                View all articles <Icon name="arrow" size={16} strokeWidth={2} className="nudge" />
              </Link>
            }
          />
          <div className="flex flex-wrap items-start gap-x-14 gap-y-12">
            <ArticleCard post={lead} variant="lead" className="flex-[7_1_520px]" />
            <div className="flex min-w-0 flex-[5_1_360px] flex-col">
              {compact.map((post, i) => (
                <ArticleCard key={post.slug} post={post} variant="compact" className={i === 0 ? "pb-7" : "border-t border-line py-7"} />
              ))}
              <BrowseAllLink />
            </div>
          </div>
        </section>
      )}

      {quoted && <PullQuote post={quoted} />}

      <NewsletterPanel />
    </>
  );
}

function Hero({ latest }: { latest?: PostMeta }) {
  return (
    <section className="intro on-dark bg-forest text-on-dark">
      <IntroFlag />
      <div className="wrap sec flex flex-wrap items-center gap-16 lg:pt-14 lg:pb-28">
        <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-7">
          <Eyebrow tone="sprout" dot className="rise">Fitness &amp; Wellness Journal</Eyebrow>
          <h1 className="m-0 font-serif text-display font-[350] tracking-[-0.03em]">
            <span className="rise block" style={{ animationDelay: ".1s" }}>Move well.</span>
            <span className="rise block" style={{ animationDelay: ".22s" }}>Eat well.</span>
            <em className="rise block font-light text-sprout" style={{ animationDelay: ".34s" }}>Live rooted.</em>
          </h1>
          <p className="rise m-0 max-w-[470px] text-[19px] leading-[1.55] text-on-dark-muted xl:text-[21px]" style={{ animationDelay: ".5s" }}>
            A calm corner of the internet for those who believe wellness is a lifelong practice — not a quick fix.
          </p>
          <div className="rise mt-2 flex flex-wrap items-center gap-x-7 gap-y-5 max-md:flex-col max-md:items-stretch" style={{ animationDelay: ".62s" }}>
            <ButtonLink href="/blog" variant="paper" arrow stack>Explore articles</ButtonLink>
            <Link href="/about" className="text-link self-center text-base font-medium [--link-line:var(--color-link-line)]">Our philosophy</Link>
          </div>
        </div>
        <div className="relative flex min-w-0 flex-[1_1_420px] flex-col items-center">
          <RingsIllustration intro className="max-w-[500px] max-lg:max-w-[420px]" />
          {latest && <LatestStoryCard post={latest} />}
        </div>
      </div>
    </section>
  );
}

// The newest post, floating over the illustration's bottom-left on wide
// screens and sitting under it on mobile.
function LatestStoryCard({ post }: { post: PostMeta }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      aria-labelledby="latest-title"
      className="rise card flex w-full flex-col gap-2.5 rounded-card bg-paper px-[22px] py-5 text-forest shadow-float max-md:-mt-7 md:absolute md:-bottom-2 md:left-0 md:w-80"
      style={{ animationDelay: "1.1s" }}
    >
      <Kicker>New · {CATEGORIES[post.category].label}</Kicker>
      <span id="latest-title" className="ttl font-serif text-[21px] leading-[1.25]">{post.title}</span>
      <span className="text-[13px] text-muted">{postMeta(post)}</span>
    </Link>
  );
}

function BrowseAllLink() {
  return (
    <Link href="/blog" className="reveal mt-2 flex items-center justify-between gap-4 rounded-card border border-dashed border-dash px-6 py-[22px] text-[15px] text-body">
      <span>Browse every article in the journal</span>
      <Icon name="arrow" size={18} strokeWidth={2} className="nudge" />
    </Link>
  );
}

function PullQuote({ post }: { post: PostMeta }) {
  return (
    <section className="bg-sage-soft" aria-label="From the journal">
      <figure className="wrap wrap-narrow sec flex flex-col gap-8 lg:py-28">
        <svg width="48" height="36" viewBox="0 0 48 36" aria-hidden="true" className="text-clay">
          <path d="M0 36V20C0 8 7 1 19 0v7C12 9 9 13 9 19h10v17H0Zm29 0V20C29 8 36 1 48 0v7c-7 2-10 6-10 12h10v17H29Z" fill="currentColor" />
        </svg>
        <blockquote className="reveal m-0 font-serif text-quote font-[350] italic tracking-[-0.02em]">
          <p className="m-0">{post.pullQuote}</p>
        </blockquote>
        <figcaption>
          <Link href={`/blog/${post.slug}`} className="text-[15px] text-moss hover:underline">
            <span className="font-semibold">From the journal</span> — {post.title}
          </Link>
        </figcaption>
      </figure>
    </section>
  );
}
