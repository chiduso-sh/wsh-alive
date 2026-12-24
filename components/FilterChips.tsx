import Link from "next/link";
import { CATEGORIES, CATEGORY_SLUGS, type Category } from "@/lib/categories";

// "All" plus one chip per pillar, each with its post count ("soon" when it has
// none). They're links, not filters in place: each pillar has its own static
// page, so the current one is marked with aria-current.
export default function FilterChips({
  current, counts, total, tone = "light",
}: { current?: Category; counts: Record<Category, number>; total: number; tone?: "light" | "dark" }) {
  const chips: { href: string; label: string; count: string; active: boolean }[] = [
    { href: "/blog", label: "All", count: String(total), active: !current },
    ...CATEGORY_SLUGS.map(slug => ({
      href: `/${slug}`, label: CATEGORIES[slug].label, count: counts[slug] ? String(counts[slug]) : "soon", active: current === slug,
    })),
  ];
  const style = tone === "dark"
    ? { on: "border-sprout bg-sprout text-forest", off: "border-line-dark text-on-dark hover:bg-forest-raised" }
    : { on: "border-forest bg-forest text-paper", off: "border-line text-forest hover:bg-sage-soft" };

  return (
    <nav aria-label="Filter by pillar" className="flex flex-wrap gap-2.5">
      {chips.map(chip => (
        <Link
          key={chip.href} href={chip.href} aria-current={chip.active ? "page" : undefined}
          className={`chip inline-flex h-11 items-center gap-2 rounded-full border px-[18px] text-[15px] font-medium ${chip.active ? style.on : style.off}`}
        >
          {chip.label}
          <span className="text-xs opacity-75">{chip.count}</span>
        </Link>
      ))}
    </nav>
  );
}
