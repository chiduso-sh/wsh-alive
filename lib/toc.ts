import { isValidElement, type ReactNode } from "react";

// Section anchors for an article. The table of contents reads the "## "
// headings from the Markdown source, and the MDX h2 renders the same text, so
// both sides run their text through slugify() and the ids always agree.

export type TocEntry = { id: string; text: string };

// "Growing isn't free — and light reps cost more" → "growing-isnt-free-and-light-reps-cost-more"
export function slugify(text: string) {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Inline Markdown to plain text: links keep their label, emphasis and code
// markers go.
function stripInline(md: string) {
  return md.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_`]/g, "").trim();
}

export function headings(markdown: string): TocEntry[] {
  const entries: TocEntry[] = [];
  let fenced = false;
  for (const line of markdown.split(/\r?\n/)) {
    if (line.startsWith("```")) fenced = !fenced;
    const m = !fenced && /^##\s+(.+?)\s*#*\s*$/.exec(line);
    if (m) {
      const text = stripInline(m[1]);
      entries.push({ id: slugify(text), text });
    }
  }
  return entries;
}

// The text of rendered React children, for the h2's id.
export function nodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return nodeText(node.props.children);
  return "";
}
