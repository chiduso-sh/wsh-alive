import Link from "next/link";
import Icon from "@/components/Icon";
import { Badge } from "@/components/ui";
import { CATEGORIES, pillarNumber, type Category } from "@/lib/categories";
import { articleCount } from "@/lib/format";

// Numbered category card: rule on top, italic numeral and line icon, the
// pillar name and its article count ("First essays soon" when it has none).
// Hover styles live in globals.css (.pillar).
export default function PillarCard({ slug, count }: { slug: Category; count: number }) {
  const { label, icon } = CATEGORIES[slug];
  return (
    <Link href={`/${slug}`} className="pillar reveal flex flex-col gap-3.5 border-t-[1.5px] border-forest pt-6 pb-2">
      <div className="flex items-center justify-between">
        <span className="pslide pnum inline-block font-serif text-base italic text-clay">{pillarNumber(slug)}</span>
        <Icon name={icon} size={28} strokeWidth={1.6} className="nudge text-moss" />
      </div>
      <span className="pslide pname self-start font-serif text-[34px] leading-[1.2] tracking-[-0.01em]">{label}</span>
      {count === 0 ? (
        <span className="pslide self-start"><Badge>First essays soon</Badge></span>
      ) : (
        <span className="pslide pcount self-start text-sm text-muted">
          {articleCount(count)} <span className="pgo" aria-hidden="true">→</span>
        </span>
      )}
    </Link>
  );
}
