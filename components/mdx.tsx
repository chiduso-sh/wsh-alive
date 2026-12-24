import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { nodeText, slugify } from "@/lib/toc";

// Components the article body is rendered with (next-mdx-remote). Plain
// Markdown maps onto most of them; Stat and Footnote are written as tags in a
// post. Numbered lists and blockquotes are styled in globals.css (.prose).

function H2({ children, ...props }: ComponentPropsWithoutRef<"h2">) {
  return <h2 id={slugify(nodeText(children))} {...props}>{children}</h2>;
}

// A link whose text is just "DOI" becomes a small pill pointing at the study.
function A({ href = "", children, ...props }: ComponentPropsWithoutRef<"a">) {
  if (nodeText(children).trim() === "DOI" && href.startsWith("https://doi.org/")) {
    return (
      <a href={href} className="doi" aria-label={`Study source, DOI ${href.slice("https://doi.org/".length)}`} {...props}>
        DOI
      </a>
    );
  }
  return <a href={href} {...props}>{children}</a>;
}

// <Stat value="+41%">What the number measures.</Stat>
function Stat({ value, children }: { value: string; children: ReactNode }) {
  return (
    <aside className="stat reveal on-dark flex flex-wrap items-center gap-x-8 gap-y-3 rounded-cover bg-forest px-7 py-7 text-on-dark md:px-9 md:py-8">
      <span className="font-serif text-[clamp(64px,7vw,88px)] leading-[0.9] font-light tracking-[-0.03em] text-sprout">{value}</span>
      <span className="flex-[1_1_240px] text-base leading-[1.55] text-on-dark-muted">{children}</span>
    </aside>
  );
}

// <Footnote>Sources and the not-medical-advice line.</Footnote>
function Footnote({ children }: { children: ReactNode }) {
  return <p className="footnote border-t border-line pt-6 text-[15px] leading-relaxed text-muted italic">{children}</p>;
}

export const mdxComponents = { h2: H2, a: A, Stat, Footnote };
