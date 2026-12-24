"use client";
import { useEffect, useRef, useState } from "react";
import Icon, { type IconName } from "@/components/Icon";

// Copies text to the clipboard and shows "Copied" for 2 seconds; a hidden
// status line tells screen readers it worked. `text` can be a function so the
// value is read at click time (the page URL, for instance).
export default function CopyButton({
  text, label, copiedStatus, icon, className,
}: {
  text: string | (() => string);
  label: string;
  copiedStatus: string;
  icon?: IconName;
  className: string;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(typeof text === "function" ? text() : text);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard blocked: the text is still on the page to select */ }
  }

  const shown = copied ? "check" : icon;
  return (
    <>
      <button type="button" onClick={copy} className={className}>
        {shown && <Icon name={shown} size={16} />}
        {copied ? "Copied" : label}
      </button>
      <span role="status" className="sr-only">{copied ? copiedStatus : ""}</span>
    </>
  );
}
