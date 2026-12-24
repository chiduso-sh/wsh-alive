import Link from "next/link";
import Icon from "@/components/Icon";

// Shared primitives for the redesign: eyebrow labels, badges, pill buttons and
// underlined text links. Server-safe (no state).

type Tone = "clay" | "sprout" | "muted" | "moss";

const EYEBROW_TONE: Record<Tone, string> = {
  clay: "text-clay",
  sprout: "text-sprout",
  muted: "text-muted",
  moss: "text-moss",
};

export function Eyebrow({
  tone = "clay", dot = false, className = "", children, as: Tag = "p",
}: { tone?: Tone; dot?: boolean; className?: string; children: React.ReactNode; as?: "p" | "span" }) {
  return (
    <Tag className={`m-0 flex items-center gap-2.5 text-[13px] font-semibold uppercase tracking-[0.16em] ${EYEBROW_TONE[tone]} ${className}`}>
      {dot && <span className="size-2 rounded-full bg-current" aria-hidden="true" />}
      {children}
    </Tag>
  );
}

// Category label above a card title: 12px, clay, tracked.
export function Kicker({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`text-xs font-semibold uppercase tracking-[0.12em] text-clay ${className}`}>{children}</span>;
}

export function Badge({
  children, tone = "sage", className = "",
}: { children: React.ReactNode; tone?: "sage" | "sprout"; className?: string }) {
  const colours = tone === "sprout" ? "bg-sprout text-forest" : "bg-sage-soft text-moss";
  return (
    <span className={`inline-flex w-fit items-center rounded-full px-2.5 py-[5px] text-xs font-semibold uppercase tracking-[0.08em] ${colours} ${className}`}>
      {children}
    </span>
  );
}

export type ButtonVariant = "sprout" | "paper" | "forest" | "outline" | "outline-forest" | "outline-dark";

const VARIANT: Record<ButtonVariant, string> = {
  sprout: "bg-sprout text-forest hover:bg-sprout-hover",
  paper: "bg-paper text-forest hover:bg-paper-hover",
  forest: "bg-forest text-paper",
  outline: "border border-line text-forest hover:bg-sage-soft",
  "outline-forest": "border border-forest text-forest hover:bg-sage-soft",
  "outline-dark": "border border-line-dark text-on-dark hover:bg-forest-raised",
};

const SIZE = {
  md: "h-11 px-[22px] text-[15px]",
  lg: "h-14 px-7 text-base",
};

export function buttonClass(variant: ButtonVariant = "forest", size: keyof typeof SIZE = "lg", className = "") {
  return `pill inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full font-semibold ${VARIANT[variant]} ${SIZE[size]} ${className}`;
}

// A pill link; `arrow` adds the nudging arrow after the label. `stack` makes it
// full width on mobile, where CTA rows stack.
export function ButtonLink({
  href, variant = "forest", size = "lg", arrow = false, stack = false, className = "", children,
}: {
  href: string; variant?: ButtonVariant; size?: keyof typeof SIZE; arrow?: boolean; stack?: boolean;
  className?: string; children: React.ReactNode;
}) {
  const cls = buttonClass(variant, size, `${stack ? "max-md:w-full" : ""} ${className}`);
  const inner = (
    <>
      {children}
      {arrow && <Icon name="arrow" size={18} strokeWidth={2} className="nudge" />}
    </>
  );
  return href.startsWith("mailto:") || href.startsWith("http")
    ? <a href={href} className={cls}>{inner}</a>
    : <Link href={href} className={cls}>{inner}</Link>;
}

export function TextLink({
  href, className = "", children, arrow = false,
}: { href: string; className?: string; children: React.ReactNode; arrow?: boolean }) {
  return (
    <Link href={href} className={`text-link inline-flex w-fit items-center gap-2 font-medium ${className}`}>
      {children}
      {arrow && <Icon name="arrow" size={16} strokeWidth={2} className="nudge" />}
    </Link>
  );
}

// "WSH Alive" set in Fraunces with the italic run in the accent.
export function Wordmark({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  return (
    <span className={`font-serif tracking-[-0.01em] ${className}`}>
      WSH <em className={`font-normal ${tone === "dark" ? "text-sprout" : "text-moss"}`}>Alive</em>
    </span>
  );
}

// Section title with an optional italic tail ("Four pillars, *one practice.*").
export function SectionHeader({
  title, italicTail, aside, headingId, className = "",
}: { title: string; italicTail?: string; aside?: React.ReactNode; headingId?: string; className?: string }) {
  return (
    <div className={`reveal flex flex-wrap items-end justify-between gap-4 ${className}`}>
      <h2 id={headingId} className="m-0 font-serif text-section font-[350] tracking-[-0.02em]">
        {title}{italicTail && <> <em className="font-light">{italicTail}</em></>}
      </h2>
      {aside}
    </div>
  );
}
