"use client";
import { useEffect, useState } from "react";
import type { TocEntry } from "@/lib/toc";

// "On this page": a sticky sidebar from 1024px, a collapsible <details> above
// the article below that. The section being read is highlighted.

function useActiveSection(entries: TocEntry[]) {
  const [active, setActive] = useState(entries[0]?.id);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      // The last heading above 30% of the viewport is the one being read.
      const line = window.innerHeight * 0.3;
      let current = entries[0]?.id;
      for (const { id } of entries) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [entries]);
  return active;
}

function Links({ entries, active }: { entries: TocEntry[]; active?: string }) {
  return entries.map(({ id, text }) => (
    <a
      key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}
      className={`border-l-2 py-2 pl-3.5 text-sm leading-[1.4] transition-colors hover:border-forest hover:text-forest ${
        active === id ? "border-forest font-semibold text-forest" : "border-line text-muted"
      }`}
    >
      {text}
    </a>
  ));
}

export function TocSidebar({ entries }: { entries: TocEntry[] }) {
  const active = useActiveSection(entries);
  return (
    <nav aria-label="On this page" className="sticky top-28 hidden flex-[0_0_220px] flex-col gap-0.5 lg:flex">
      <span className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted">On this page</span>
      <Links entries={entries} active={active} />
    </nav>
  );
}

export function TocDetails({ entries }: { entries: TocEntry[] }) {
  const active = useActiveSection(entries);
  return (
    <details className="mb-8 rounded-2xl border border-line px-5 py-4 lg:hidden">
      <summary className="cursor-pointer text-[15px] font-semibold">On this page</summary>
      <nav aria-label="On this page" className="mt-3 flex flex-col">
        <Links entries={entries} active={active} />
      </nav>
    </details>
  );
}
