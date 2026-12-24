import Icon, { type IconName } from "@/components/Icon";
import { Eyebrow } from "@/components/ui";

// A centred one-message page: icon circle, eyebrow, title, a few lines and a
// row of actions. Used for the subscribe, confirm and unsubscribe states.
export default function StatePage({
  icon, eyebrow, title, italicTail, children, actions, headingId,
}: {
  icon: IconName;
  eyebrow: string;
  title: string;
  italicTail?: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
  headingId?: string;
}) {
  return (
    <section className="wrap sec flex flex-col items-center gap-6 py-20 text-center md:pt-30 md:pb-[140px]">
      <div className="rise flex size-[120px] items-center justify-center rounded-full bg-sage-soft text-moss" aria-hidden="true">
        <Icon name={icon} size={48} strokeWidth={1.6} />
      </div>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1
        id={headingId}
        tabIndex={headingId ? -1 : undefined}
        className="rise m-0 font-serif text-[clamp(44px,6vw,84px)] leading-[0.98] font-[350] tracking-[-0.03em] outline-none"
      >
        {title}{italicTail && <> <em className="font-light text-moss">{italicTail}</em></>}
      </h1>
      {children && (
        <div className="rise max-w-[560px] text-lg leading-relaxed text-body [&_p]:m-0 [&_p+p]:mt-3" style={{ animationDelay: ".2s" }}>
          {children}
        </div>
      )}
      {actions && (
        <div className="rise mt-2 flex flex-wrap justify-center gap-3.5 max-md:w-full max-md:flex-col" style={{ animationDelay: ".3s" }}>
          {actions}
        </div>
      )}
    </section>
  );
}
