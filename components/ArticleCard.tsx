import Link from "next/link";
import CategoryArt from "@/components/CategoryArt";
import { Kicker } from "@/components/ui";
import { CATEGORIES } from "@/lib/categories";
import { postMeta } from "@/lib/format";
import type { PostMeta } from "@/lib/posts";

// One card per post, in three layouts. The whole card is one link, named by
// its title (aria-labelledby), so the category and meta above it aren't read
// as part of the link name.
//   lead    big cover, title and excerpt (home "Featured reads")
//   compact square thumbnail beside the title (home list)
//   grid    4:3 cover, title and excerpt (journal and pillar grids)

type Variant = "lead" | "compact" | "grid";

export default function ArticleCard({
  post, variant, headingLevel = "h3", titleClass, className = "",
}: { post: PostMeta; variant: Variant; headingLevel?: "h2" | "h3"; titleClass?: string; className?: string }) {
  const Title = headingLevel;
  const titleId = `${variant}-${post.slug}`;
  const meta = (
    <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
      <Kicker>{CATEGORIES[post.category].label}</Kicker>
      <span className="text-[13px] text-muted">{postMeta(post)}</span>
    </div>
  );

  if (variant === "compact") {
    return (
      <Link href={`/blog/${post.slug}`} aria-labelledby={titleId} className={`card reveal flex items-start gap-4 md:gap-6 ${className}`}>
        <CategoryArt post={post} className="size-24 rounded-card md:size-[148px]" sizes="148px" />
        <div className="flex min-w-0 flex-1 flex-col gap-2.5">
          <Kicker>{CATEGORIES[post.category].label}</Kicker>
          <Title id={titleId} className="ttl m-0 font-serif text-[22px] leading-[1.2] font-normal md:text-[26px]">{post.title}</Title>
          <span className="text-[13px] text-muted">{postMeta(post)}</span>
        </div>
      </Link>
    );
  }

  const lead = variant === "lead";
  return (
    <Link href={`/blog/${post.slug}`} aria-labelledby={titleId} className={`card reveal flex min-w-0 flex-col ${lead ? "gap-6" : "gap-[18px]"} ${className}`}>
      <CategoryArt
        post={post}
        className={lead ? "aspect-[16/10] w-full rounded-cover" : "aspect-[4/3] w-full rounded-card"}
        sizes={lead ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1600px) 25vw, (min-width: 768px) 50vw, 100vw"}
      />
      {meta}
      <Title
        id={titleId}
        className={`ttl m-0 font-serif font-normal ${titleClass ?? (lead ? "text-[clamp(30px,3.2vw,44px)] leading-[1.1] tracking-[-0.015em]" : "text-[28px] leading-[1.15] tracking-[-0.01em]")}`}
      >
        {post.title}
      </Title>
      <p className={`m-0 text-body ${lead ? "max-w-[620px] text-lg leading-relaxed xl:text-[21px]" : "text-base leading-[1.55]"}`}>{post.excerpt}</p>
    </Link>
  );
}
