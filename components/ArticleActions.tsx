"use client";
import CopyButton from "@/components/CopyButton";
import Icon from "@/components/Icon";
import { buttonClass } from "@/components/ui";
import { openChat } from "@/lib/assistant/open-chat";

// The article header's "Copy link" and "Ask about this" buttons.

export function CopyLinkButton() {
  return (
    <CopyButton
      text={() => window.location.origin + window.location.pathname}
      label="Copy link" copiedStatus="Link copied" icon="link"
      className={buttonClass("outline", "md", "h-11 px-4 text-sm font-medium")}
    />
  );
}

// Opens the assistant with a question about the article ready to send.
export function AskButton({ title, variant = "small", children }: { title: string; variant?: "small" | "large"; children: React.ReactNode }) {
  const cls = variant === "large"
    ? buttonClass("forest", "lg", "max-md:w-full")
    : buttonClass("forest", "md", "h-11 px-4 text-sm font-medium");
  return (
    <button type="button" onClick={() => openChat(`I just read "${title}". `)} className={cls} aria-haspopup="dialog">
      {variant === "small" && <Icon name="leaf" size={16} />}
      {children}
      {variant === "large" && <Icon name="leaf" size={18} />}
    </button>
  );
}

// A card-sized button that opens the assistant with an empty message box.
export function AskCardButton({ title, subtitle, className = "" }: { title: string; subtitle: string; className?: string }) {
  return (
    <button
      type="button" onClick={() => openChat()} aria-haspopup="dialog"
      className={`card flex w-full items-center gap-4 rounded-[28px] border border-line px-8 py-7 text-left transition-colors hover:bg-card ${className}`}
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-forest text-sprout" aria-hidden="true">
        <Icon name="leaf" size={22} strokeWidth={1.8} />
      </span>
      <span className="flex flex-col gap-1">
        <span className="ttl font-serif text-xl leading-tight">{title}</span>
        <span className="text-sm text-muted">{subtitle}</span>
      </span>
    </button>
  );
}
