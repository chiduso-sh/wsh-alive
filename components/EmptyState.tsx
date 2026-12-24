import { ArtFrame } from "@/components/CategoryArt";
import { ButtonLink, TextLink } from "@/components/ui";
import type { ArtName } from "@/lib/art";

// Shown on a pillar page with no posts yet: the pillar's art, a "check back
// soon" line and a nudge towards the weekly letter.
export default function EmptyState({ label, art }: { label: string; art: ArtName }) {
  return (
    <div className="reveal flex flex-wrap items-center gap-x-16 gap-y-10 rounded-cover bg-sage-soft p-6 md:rounded-panel md:p-14">
      <div className="min-w-0 max-w-[420px] flex-[1_1_300px]">
        <ArtFrame art={art} className="aspect-square w-full rounded-cover" />
      </div>
      <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-5">
        <h2 className="m-0 font-serif text-[clamp(34px,4vw,52px)] leading-[1.05] font-[350] tracking-[-0.02em]">
          No articles yet — <em className="font-light">check back soon.</em>
        </h2>
        <p className="m-0 text-lg leading-relaxed text-body">
          The weekly letter is the first place new essays appear. Join, and the first {label} piece will reach you on the Sunday it&apos;s published.
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3.5 max-md:flex-col max-md:items-stretch">
          <ButtonLink href="/subscribe" variant="forest" arrow stack>Join the weekly letter</ButtonLink>
          <TextLink href="/blog" className="self-center text-[15px] [--link-line:var(--color-forest)]">Browse the journal</TextLink>
        </div>
      </div>
    </div>
  );
}
