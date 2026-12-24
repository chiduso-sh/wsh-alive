import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/Icon";
import RingsIllustration from "@/components/RingsIllustration";
import { ButtonLink, Eyebrow } from "@/components/ui";
import { CATEGORIES, CATEGORY_SLUGS } from "@/lib/categories";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="wrap sec flex flex-col items-center gap-[22px] pb-24 text-center lg:pt-24 lg:pb-[140px]">
      {/* "4◯4": the tree rings stand in for the zero. Decorative; the heading says it. */}
      <p className="rise m-0 font-serif text-[clamp(140px,22vw,300px)] leading-none font-light tracking-[-0.04em]" aria-hidden="true">
        4<span className="mx-[0.02em] inline-block w-[0.82em] align-[-0.08em]"><RingsIllustration intro /></span>4
      </p>
      <Eyebrow>404</Eyebrow>
      <h1 className="rise m-0 font-serif text-[clamp(40px,5vw,64px)] leading-[0.98] font-[350] tracking-[-0.03em]">Page not found</h1>
      <p className="rise m-0 text-[19px] text-body" style={{ animationDelay: ".2s" }}>This page has wandered off the trail.</p>
      <div className="rise mt-2 flex flex-wrap justify-center gap-3.5 max-md:w-full max-md:flex-col" style={{ animationDelay: ".3s" }}>
        <ButtonLink href="/" variant="forest" stack>Back to home</ButtonLink>
        <ButtonLink href="/blog" variant="outline-forest" stack>Browse the journal</ButtonLink>
      </div>
      <nav aria-labelledby="pillars-label" className="mt-8 flex flex-col items-center gap-3.5">
        <span id="pillars-label" className="text-sm text-muted">Or pick up a pillar</span>
        <ul className="m-0 flex list-none flex-wrap justify-center gap-2.5 p-0">
          {CATEGORY_SLUGS.map(slug => (
            <li key={slug}>
              <Link href={`/${slug}`} className="pill inline-flex h-11 items-center gap-2 rounded-full border border-line px-4 text-[15px] hover:bg-sage-soft">
                <Icon name={CATEGORIES[slug].icon} size={16} strokeWidth={2} className="text-moss" />
                {CATEGORIES[slug].label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
