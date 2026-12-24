import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { AskButton, CopyLinkButton } from "@/components/ArticleActions";
import ArticleCard from "@/components/ArticleCard";
import CategoryArt from "@/components/CategoryArt";
import Icon from "@/components/Icon";
import { mdxComponents } from "@/components/mdx";
import NewsletterCta from "@/components/NewsletterCta";
import { TocDetails, TocSidebar } from "@/components/TableOfContents";
import { Badge, SectionHeader } from "@/components/ui";
import { CATEGORIES } from "@/lib/categories";
import { formatDate } from "@/lib/format";
import { getAllPosts, getPostBySlug, type PostMeta } from "@/lib/posts";
import { headings } from "@/lib/toc";

type Props = { params: Promise<{ slug: string }> };

// Only the posts found at build time exist; any other slug is a 404 without
// touching the filesystem.
export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllPosts().map(p => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};
  return {
    title: post.meta.title,
    description: post.meta.excerpt,
    openGraph: { title: post.meta.title, description: post.meta.excerpt },
  };
}

// Same pillar first, then the newest of the rest.
function keepReading(current: PostMeta) {
  const others = getAllPosts().filter(p => p.slug !== current.slug);
  return [...others.filter(p => p.category === current.category), ...others.filter(p => p.category !== current.category)].slice(0, 3);
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const { meta, content } = post;
  const toc = headings(content);
  const showToc = toc.length >= 2;
  const researchLed = content.includes("https://doi.org/");
  const next = keepReading(meta);

  return (
    <>
      <div aria-hidden="true" className="reading-progress fixed inset-x-0 top-0 z-50 h-1 bg-moss" />

      <section className="wrap wrap-narrow sec flex flex-col gap-6 lg:pt-14 lg:pb-12">
        <Link href="/blog" className="inline-flex w-fit items-center gap-2 text-sm font-medium text-muted hover:text-forest">
          <Icon name="arrow-left" size={16} strokeWidth={2} /> Back to journal
        </Link>
        <Link href={`/${meta.category}`} className="w-fit"><Badge>{CATEGORIES[meta.category].label}</Badge></Link>
        <h1 className="rise m-0 max-w-[980px] font-serif text-[clamp(40px,5.6vw,76px)] leading-[1.04] font-[350] tracking-[-0.03em]">{meta.title}</h1>
        <p className="rise m-0 max-w-[760px] text-[clamp(18px,1.6vw,22px)] leading-[1.55] text-body" style={{ animationDelay: ".15s" }}>{meta.excerpt}</p>
        <div className="rise flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-5" style={{ animationDelay: ".25s" }}>
          <span className="text-sm text-muted">
            <time dateTime={meta.date}>{formatDate(meta.date)}</time> · {meta.readTime}{researchLed && " · Research-led"}
          </span>
          <div className="flex gap-2.5">
            <CopyLinkButton />
            <AskButton title={meta.title}>Ask about this</AskButton>
          </div>
        </div>
      </section>

      <div className="wrap wrap-narrow pb-12 lg:pb-16">
        <CategoryArt post={meta} className="rise aspect-[16/10] w-full rounded-cover md:aspect-[21/9] md:rounded-[28px]" sizes="(min-width: 1600px) 1240px, (min-width: 1024px) 1080px, 100vw" />
      </div>

      <section className="wrap wrap-narrow flex items-start gap-[72px] pb-20 lg:pb-24">
        {showToc && <TocSidebar entries={toc} />}
        <div className="min-w-0 max-w-[700px] flex-1">
          {showToc && <TocDetails entries={toc} />}
          <article className="prose">
            <MDXRemote source={content} components={mdxComponents} />
          </article>
        </div>
      </section>

      <section className="wrap wrap-narrow pb-20 lg:pb-24" aria-labelledby="ask-title">
        <div className="reveal flex flex-wrap items-center justify-between gap-x-10 gap-y-6 rounded-cover bg-sage-soft px-6 py-8 md:rounded-[28px] md:px-12 md:py-10">
          <div className="flex flex-[1_1_380px] flex-col gap-2.5">
            <h2 id="ask-title" className="m-0 font-serif text-[clamp(26px,2.6vw,34px)] leading-[1.15] font-normal">Got a question about this article?</h2>
            <p className="m-0 text-base leading-relaxed text-body">Ask WSH, the journal&apos;s assistant. It can talk it through and point you to related reads.</p>
          </div>
          <AskButton title={meta.title} variant="large">Ask WSH</AskButton>
        </div>
      </section>

      {next.length > 0 && (
        <section className="wrap flex flex-col gap-10 border-t border-line pt-6 pb-20 lg:pb-24" aria-label="Keep reading">
          <SectionHeader
            title="Keep reading"
            className="pt-10"
            aside={
              <Link href="/blog" className="text-link inline-flex items-center gap-2 text-[15px] font-semibold">
                All articles <Icon name="arrow" size={16} strokeWidth={2} className="nudge" />
              </Link>
            }
          />
          <div className="g3">
            {next.map((p, i) => (
              <ArticleCard key={p.slug} post={p} variant="grid" excerpt={false} titleClass="text-2xl leading-[1.18] tracking-[-0.01em]" className={i === 2 ? "max-lg:hidden" : ""} />
            ))}
          </div>
        </section>
      )}

      <NewsletterCta />
    </>
  );
}
