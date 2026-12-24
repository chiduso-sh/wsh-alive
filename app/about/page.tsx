import type { Metadata } from "next";
import Icon, { type IconName } from "@/components/Icon";
import RingsIllustration from "@/components/RingsIllustration";
import { ButtonLink, Eyebrow } from "@/components/ui";

export const metadata: Metadata = { title: "About" };

const BELIEFS: { n: string; icon: IconName; title: string; text: string }[] = [
  { n: "01", icon: "dumbbell", title: "Move", text: "Move your body in ways that feel good." },
  { n: "02", icon: "bowl", title: "Eat", text: "Eat food that nourishes you." },
  { n: "03", icon: "sun", title: "Rest", text: "Sleep. Rest. Repeat." },
];

export default function AboutPage() {
  return (
    <>
      <section className="wrap sec flex flex-wrap items-center gap-14 lg:pt-[88px] lg:pb-24">
        <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-6">
          <Eyebrow>Our philosophy</Eyebrow>
          <h1 className="rise m-0 font-serif text-[clamp(52px,7vw,108px)] leading-[0.98] font-[350] tracking-[-0.03em]">
            Wellness is a <em className="font-light text-moss">lifelong practice.</em>
          </h1>
          <p className="rise m-0 max-w-[560px] text-xl leading-relaxed text-body xl:text-[21px]" style={{ animationDelay: ".2s" }}>
            WSH Alive was born out of frustration with the noise — the 30-day challenges, the extreme diets, the hustle culture that treats your body like a machine to be optimized rather than a life to be lived.
          </p>
        </div>
        <div className="flex min-w-0 flex-[1_1_340px] justify-center rounded-cover bg-forest px-8 pt-12 pb-10 md:rounded-panel">
          <RingsIllustration intro className="max-w-[420px]" />
        </div>
      </section>

      <section className="bg-sage-soft" aria-labelledby="beliefs-title">
        <div className="wrap sec flex flex-col gap-12 lg:py-[104px]">
          <div className="reveal flex flex-col gap-3.5">
            <Eyebrow>What we believe</Eyebrow>
            <h2 id="beliefs-title" className="m-0 font-serif text-[clamp(36px,4.6vw,60px)] leading-[1.05] font-[350] tracking-[-0.02em]">
              We believe fitness is <em className="font-light">simple.</em>
            </h2>
          </div>
          <ul className="g3 m-0 list-none p-0">
            {BELIEFS.map(b => (
              <li key={b.n} className="reveal flex flex-col gap-[18px] rounded-cover bg-paper p-8">
                <div className="flex items-center justify-between">
                  <span className="font-serif text-lg italic text-clay" aria-hidden="true">{b.n}</span>
                  <Icon name={b.icon} size={28} strokeWidth={1.6} className="text-moss" />
                </div>
                <span className="font-serif text-[44px] leading-none tracking-[-0.02em]">{b.title}</span>
                <p className="m-0 text-[17px] leading-[1.55] text-body">{b.text}</p>
              </li>
            ))}
          </ul>
          <p className="reveal m-0 text-center font-serif text-[clamp(26px,3vw,38px)] font-light italic">Over years, not weeks.</p>
        </div>
      </section>

      <section className="on-dark bg-forest text-on-dark" aria-labelledby="test-title">
        <div className="wrap wrap-narrow sec flex flex-col items-start gap-7 lg:py-30">
          <Eyebrow tone="sprout">Our editorial test</Eyebrow>
          <h2 id="test-title" className="reveal m-0 font-serif text-[clamp(40px,6vw,88px)] leading-[1.02] font-light tracking-[-0.03em]">
            Will this still make sense in <em className="text-sprout">ten years?</em>
          </h2>
          <p className="reveal m-0 max-w-[620px] text-[19px] leading-relaxed text-on-dark-muted xl:text-[21px]">
            Every article on this blog is written with one question in mind: will this still make sense in ten years? If the answer is yes, we publish it.
          </p>
          <ButtonLink href="/blog" variant="sprout" arrow stack>Read the journal</ButtonLink>
        </div>
      </section>
    </>
  );
}
