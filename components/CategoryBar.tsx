import Link from "next/link";
import Icon from "@/components/Icon";
import { getAllPosts } from "@/lib/posts";
import { CATEGORIES, CATEGORY_SLUGS } from "@/lib/categories";

export default function CategoryBar() {
  const posts = getAllPosts();

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 border-b border-line">
      {CATEGORY_SLUGS.map((slug, i) => {
        const { label, icon } = CATEGORIES[slug];
        const count = posts.filter(p => p.category === slug).length;
        return (
          <Link key={slug} href={`/${slug}`}
            className={`flex items-center gap-3 px-6 py-4 no-underline hover:bg-sage-soft transition-colors border-line
              ${i < CATEGORY_SLUGS.length - 1 ? "border-r" : ""}
              ${i < 2 ? "border-b md:border-b-0" : ""}
            `}
          >
            <div className="w-9 h-9 rounded-full bg-sage-soft text-moss flex items-center justify-center flex-shrink-0">
              <Icon name={icon} size={18} />
            </div>
            <div>
              <div className="text-sm font-medium text-forest tracking-wide">{label}</div>
              <div className="text-xs text-muted font-light">{count} article{count !== 1 ? "s" : ""}</div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
