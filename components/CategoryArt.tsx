import Image from "next/image";
import { DEFAULT_ART, type ArtName } from "@/lib/art";
import type { PostMeta } from "@/lib/posts";

// Flat cover illustrations, one per motif. SVG art is the one place hex is
// allowed (docs/design spec, section 8). A post's cover image, when it has one,
// replaces the art. Decorative either way: the card's title names the link.

const GROUND: Record<ArtName, string> = {
  barbell: "bg-moss",
  bowl: "bg-sage-soft",
  plate: "bg-wood",
  waves: "bg-sand",
  sunrise: "bg-forest",
  breath: "bg-sage-soft",
};

const ART: Record<ArtName, React.ReactNode> = {
  barbell: (
    <>
      <path d="M-20 300 C120 250 220 330 360 280 S560 230 680 270" fill="none" stroke="#3E5C49" strokeWidth="2" />
      <path d="M-20 330 C120 280 220 360 360 310 S560 260 680 300" fill="none" stroke="#3E5C49" strokeWidth="2" />
      <rect x="110" y="196" width="420" height="10" rx="5" fill="#C5CEC6" />
      <rect x="150" y="120" width="34" height="162" rx="8" fill="#D4E08A" />
      <rect x="190" y="140" width="26" height="122" rx="7" fill="#8FA889" />
      <rect x="222" y="160" width="18" height="82" rx="6" fill="#EAD9BC" />
      <rect x="456" y="120" width="34" height="162" rx="8" fill="#D4E08A" />
      <rect x="424" y="140" width="26" height="122" rx="7" fill="#8FA889" />
      <rect x="400" y="160" width="18" height="82" rx="6" fill="#EAD9BC" />
    </>
  ),
  bowl: (
    <>
      <path d="M190 200 H450 A130 130 0 0 1 190 200 Z" fill="#2E4A3A" />
      <circle cx="262" cy="168" r="30" fill="#EAD9BC" />
      <circle cx="322" cy="160" r="26" fill="#9A4F2C" />
      <circle cx="378" cy="172" r="22" fill="#8FA889" />
      <path d="M300 110 C300 84 310 70 330 62" fill="none" stroke="#2E4A3A" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  plate: (
    <>
      <path d="M470 70 A42 42 0 1 0 512 128 A34 34 0 1 1 470 70 Z" fill="#2E4A3A" />
      <line x1="120" y1="262" x2="520" y2="262" stroke="#B99868" strokeWidth="3" strokeLinecap="round" />
      <circle cx="170" cy="222" r="30" fill="#9A4F2C" />
      <path d="M170 192 C172 176 180 168 192 164" fill="none" stroke="#2E4A3A" strokeWidth="4" strokeLinecap="round" />
      <circle cx="248" cy="218" r="34" fill="#F4F0E8" stroke="#2E4A3A" strokeWidth="4" />
      <circle cx="330" cy="220" r="34" fill="#8FA889" />
      <circle cx="330" cy="220" r="15" fill="#DDE4D3" />
      <ellipse cx="406" cy="214" rx="28" ry="38" fill="#F4F0E8" />
      <circle cx="474" cy="232" r="26" fill="#8A6A45" />
    </>
  ),
  waves: (
    <>
      <circle cx="420" cy="120" r="42" fill="#9A4F2C" />
      <path d="M40 270 C140 180 220 180 300 255 S470 330 600 230" fill="none" stroke="#2E4A3A" strokeWidth="12" strokeLinecap="round" />
      <path d="M40 320 C140 250 220 250 300 305 S470 360 600 290" fill="none" stroke="#8FA889" strokeWidth="7" strokeLinecap="round" />
    </>
  ),
  sunrise: (
    <>
      <line x1="60" y1="270" x2="580" y2="270" stroke="#3E5547" strokeWidth="3" strokeLinecap="round" />
      <path d="M230 270 A90 90 0 0 1 410 270 Z" fill="#D4E08A" />
      <path d="M320 150 V120 M236 186 L216 166 M404 186 L424 166 M190 250 H160 M450 250 H480" fill="none" stroke="#8FA889" strokeWidth="5" strokeLinecap="round" />
      <line x1="150" y1="310" x2="490" y2="310" stroke="#3E5547" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  breath: (
    <>
      <circle cx="320" cy="200" r="150" fill="none" stroke="#2E4A3A" strokeWidth="1.5" opacity=".25" />
      <circle cx="320" cy="200" r="112" fill="none" stroke="#2E4A3A" strokeWidth="2" opacity=".45" />
      <circle cx="320" cy="200" r="74" fill="none" stroke="#2E4A3A" strokeWidth="2.5" opacity=".7" />
      <circle cx="320" cy="200" r="38" fill="#2E4A3A" />
      <circle cx="320" cy="200" r="10" fill="#D4E08A" />
    </>
  ),
};

// `className` sets the frame: aspect ratio or size, radius.
export function ArtFrame({ art, className = "", image, sizes }: { art: ArtName; className?: string; image?: string; sizes?: string }) {
  return (
    <div className={`relative shrink-0 overflow-hidden ${GROUND[art]} ${className}`}>
      {image ? (
        <Image src={image} alt="" fill sizes={sizes ?? "(min-width: 1024px) 50vw, 100vw"} className="lift object-cover" />
      ) : (
        <svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" className="lift block size-full" aria-hidden="true">
          {ART[art]}
        </svg>
      )}
    </div>
  );
}

export default function CategoryArt({ post, className, sizes }: { post: Pick<PostMeta, "category" | "art" | "coverImage">; className?: string; sizes?: string }) {
  return <ArtFrame art={post.art ?? DEFAULT_ART[post.category]} image={post.coverImage} className={className} sizes={sizes} />;
}
