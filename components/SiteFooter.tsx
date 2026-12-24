import Link from "next/link";
import { Wordmark } from "@/components/ui";
import { CATEGORIES, CATEGORY_SLUGS } from "@/lib/categories";

const COLUMNS: [string, [string, string][]][] = [
  ["Read", [["Journal", "/blog"], ...CATEGORY_SLUGS.map(s => [CATEGORIES[s].label, `/${s}`] as [string, string])]],
  ["Journal", [["About", "/about"], ["Contact", "/contact"], ["Privacy", "/privacy"]]],
  ["Follow", [["Instagram", "https://instagram.com"], ["Newsletter", "/subscribe"]]],
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-line">
      {/* 112px bottom padding keeps the floating Ask WSH pill off the last row. */}
      <div className="wrap flex flex-col gap-14 pt-[72px] pb-28">
        <div className="flex flex-wrap justify-between gap-12">
          <div className="flex max-w-80 flex-col gap-3">
            <Wordmark className="text-[28px]" />
            <p className="m-0 text-[15px] leading-relaxed text-muted">Move well. Eat well. Live rooted.</p>
          </div>
          <div className="flex flex-wrap gap-x-[72px] gap-y-10 text-[15px]">
            {COLUMNS.map(([heading, links]) => (
              <div key={heading} className="flex flex-col gap-3">
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{heading}</span>
                {links.map(([label, href]) =>
                  href.startsWith("http")
                    ? <a key={href} href={href} className="hover:text-moss">{label}</a>
                    : <Link key={href} href={href} className="hover:text-moss">{label}</Link>,
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="reveal font-serif text-wordmark font-light tracking-[-0.04em]" aria-hidden="true">
          WSH <em className="text-moss">Alive</em>
        </div>
        <div className="flex flex-wrap justify-between gap-3 border-t border-line pt-6 text-[13px] text-muted">
          <span>© {new Date().getFullYear()} WSH Alive</span>
          <span>A wellness journal — not medical advice.</span>
        </div>
      </div>
    </footer>
  );
}
