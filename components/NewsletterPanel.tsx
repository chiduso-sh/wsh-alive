import Icon, { type IconName } from "@/components/Icon";
import SubscribeForm from "@/components/SubscribeForm";
import { Eyebrow } from "@/components/ui";

const BENEFITS: [IconName, string][] = [
  ["dumbbell", "A workout tip"],
  ["bowl", "A seasonal recipe"],
  ["sun", "Something good to carry into your week"],
];

// The forest newsletter panel: copy and benefits on the left, the sign-up
// card on the right. Used at the foot of the homepage, journal and articles.
export default function NewsletterPanel() {
  return (
    <section className="wrap sec lg:py-30" aria-labelledby="newsletter-title">
      <div className="reveal on-dark flex flex-wrap items-center gap-x-16 gap-y-12 rounded-cover bg-forest px-6 py-8 text-on-dark md:rounded-panel md:p-12 lg:p-[72px]">
        <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-6">
          <Eyebrow tone="sprout">Weekly wellness letter</Eyebrow>
          <h2 id="newsletter-title" className="m-0 font-serif text-section leading-[1.05] font-[350] tracking-[-0.02em]">
            Grounded in your inbox, <em className="font-light">every Sunday.</em>
          </h2>
          <p className="m-0 text-lg leading-relaxed text-on-dark-muted">No noise, no fads. Just one thoughtful email a week:</p>
          <ul className="m-0 flex list-none flex-col gap-3.5 p-0 text-[17px]">
            {BENEFITS.map(([icon, label]) => (
              <li key={label} className="flex items-center gap-3.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-moss text-sprout">
                  <Icon name={icon} size={16} strokeWidth={2.2} />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>
        <SubscribeForm className="flex-[1_1_360px]" />
      </div>
    </section>
  );
}
