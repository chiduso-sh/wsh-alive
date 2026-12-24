import type { Metadata } from "next";
import Icon, { type IconName } from "@/components/Icon";
import SubscribeFlow from "@/components/SubscribeFlow";
import { Eyebrow, SectionHeader, TextLink } from "@/components/ui";

export const metadata: Metadata = { title: "Subscribe" };

const BENEFITS: [IconName, string, string][] = [
  ["dumbbell", "A workout tip", "From the Workouts pillar"],
  ["bowl", "A seasonal recipe", "Whole-food cooking for the week"],
  ["sun", "Something to carry", "A small idea for the days ahead"],
];

const STEPS = [
  "Tell us your first name and email.",
  "Click the confirmation link we email you. You're only added once you do.",
  "One letter every Sunday. Every email has a one-click unsubscribe.",
];

export default function SubscribePage() {
  const intro = (
    <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-6">
      <Eyebrow tone="sprout">Weekly wellness letter</Eyebrow>
      <h1 className="rise m-0 font-serif text-[clamp(48px,6.4vw,96px)] leading-[0.98] font-[350] tracking-[-0.03em]">
        Grounded in your inbox, <em className="font-light text-sprout">every Sunday.</em>
      </h1>
      <p className="rise m-0 max-w-[520px] text-[19px] leading-relaxed text-on-dark-muted xl:text-[21px]" style={{ animationDelay: ".2s" }}>
        No noise, no fads. Just one thoughtful email a week — a workout tip, a seasonal recipe, and something good to carry into your week.
      </p>
      <ul className="m-0 mt-2 flex list-none flex-col p-0">
        {BENEFITS.map(([icon, title, sub]) => (
          <li key={title} className="reveal flex items-start gap-4 border-t border-line-dark py-5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-moss text-sprout" aria-hidden="true">
              <Icon name={icon} size={18} strokeWidth={2} />
            </span>
            <span className="flex flex-col gap-1">
              <span className="font-serif text-[22px] leading-tight">{title}</span>
              <span className="text-[15px] text-on-dark-subtle">{sub}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );

  const after = (
    <section className="wrap sec flex flex-col gap-10 lg:py-[104px]" aria-labelledby="how-title">
      <SectionHeader title="How it" italicTail="works" headingId="how-title" />
      <ol className="g3 m-0 list-none p-0">
        {STEPS.map((step, i) => (
          <li key={step} className="reveal flex flex-col gap-3.5 border-t-[1.5px] border-forest pt-6">
            <span className="font-serif text-[56px] leading-none font-light italic text-clay" aria-hidden="true">{i + 1}</span>
            <p className="m-0 text-lg leading-[1.55]">{step}</p>
          </li>
        ))}
      </ol>
      <div className="reveal flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-[20px] bg-sage-soft px-7 py-6">
        <p className="m-0 flex-[1_1_420px] text-[15px] leading-relaxed text-forest">
          Your name and address are stored with our email provider, Resend, only after you confirm. We never sell or rent your information.
        </p>
        <TextLink href="/privacy" arrow className="text-[15px] font-semibold text-moss">Read the privacy page</TextLink>
      </div>
    </section>
  );

  return <SubscribeFlow intro={intro} after={after} />;
}
