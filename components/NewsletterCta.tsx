import { ButtonLink, Eyebrow } from "@/components/ui";

// The short newsletter band (journal, pillar pages): a pitch and one button to
// /subscribe. The homepage has the full panel with the form instead.
export default function NewsletterCta() {
  return (
    <section className="wrap pt-6 pb-20 lg:pb-30" aria-labelledby="newsletter-cta-title">
      <div className="reveal on-dark flex flex-wrap items-center justify-between gap-x-16 gap-y-10 rounded-cover bg-forest px-6 py-8 text-on-dark md:rounded-panel md:px-16 md:py-14">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-3.5">
          <Eyebrow tone="sprout">Weekly wellness letter</Eyebrow>
          <h2 id="newsletter-cta-title" className="m-0 font-serif text-[clamp(32px,4vw,44px)] leading-[1.08] font-[350] tracking-[-0.02em]">
            Grounded in your inbox, <em className="font-light">every Sunday.</em>
          </h2>
          <p className="m-0 text-base leading-relaxed text-on-dark-muted">
            A workout tip, a seasonal recipe, and something good to carry into your week.
          </p>
        </div>
        <ButtonLink href="/subscribe" variant="sprout" arrow stack>Join the community</ButtonLink>
      </div>
    </section>
  );
}
