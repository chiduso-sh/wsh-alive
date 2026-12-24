"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { buttonClass } from "@/components/ui";
import { openChat } from "@/lib/assistant/open-chat";

// The article header's "Copy link" and "Ask about this" buttons.

export function CopyLinkButton() {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.origin + window.location.pathname);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard blocked: the address bar still has the link */ }
  }

  return (
    <>
      <button type="button" onClick={copy} className={buttonClass("outline", "md", "h-11 px-4 text-sm font-medium")}>
        <Icon name={copied ? "check" : "link"} size={16} />
        {copied ? "Copied" : "Copy link"}
      </button>
      <span role="status" className="sr-only">{copied ? "Link copied" : ""}</span>
    </>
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
