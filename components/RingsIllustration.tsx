// Tree-trunk cross-section with growth rings and a sprout: the brand's
// "rooted, lifelong growth" image. Copied from the reference mockup. With
// `intro`, the discs grow in, the rings draw outward and the sprout rises
// (CSS only; reduced motion shows the finished drawing). The sprout always
// sways gently unless reduced motion is on.

// [r, stroke, width, cx, cy, delay], inner → outer, as in the mockup.
const RINGS: [number, string, number, number, number, number][] = [
  [32, "#CDB287", 2, 261, 260, 0.35],
  [54, "#B99868", 1.4, 262, 261, 0.44],
  [76, "#CDB287", 2.4, 261, 259, 0.53],
  [98, "#B99868", 1.4, 263, 261, 0.62],
  [122, "#CDB287", 2, 262, 260, 0.71],
  [144, "#B99868", 1.4, 264, 262, 0.8],
  [168, "#CDB287", 2.4, 261, 258, 0.89],
  [190, "#B99868", 1.4, 263, 261, 0.98],
  [214, "#CDB287", 2, 262, 259, 1.07],
];

export default function RingsIllustration({ intro = false, className = "" }: { intro?: boolean; className?: string }) {
  const d = (s: number) => (intro ? { animationDelay: `${s}s` } : undefined);
  const anim = (cls: string) => (intro ? cls : "");
  return (
    <svg
      viewBox="0 -60 520 580"
      className={`h-auto w-full ${className}`}
      role="img"
      aria-label="A tree trunk cross-section with growth rings and a small sprout on top"
    >
      <g className={anim("rise")} style={d(1.5)}>
        <g className="sway">
          <path d="M262 12 C260 -8 259 -24 262 -42" fill="none" stroke="#8FA889" strokeWidth="4" strokeLinecap="round" />
          <path d="M262 -30 C274 -52 298 -56 306 -50 C298 -32 280 -24 262 -30 Z" fill="#D4E08A" />
          <path d="M261 -18 C248 -36 226 -38 218 -32 C226 -18 244 -12 261 -18 Z" fill="#8FA889" />
        </g>
      </g>
      <circle className={anim("grow")} cx="260" cy="260" r="250" fill="#5A3E2B" />
      <circle className={anim("grow")} style={d(0.1)} cx="261" cy="260" r="236" fill="#EAD9BC" />
      {RINGS.map(([r, stroke, width, cx, cy, delay]) => (
        <circle
          key={r} cx={cx} cy={cy} r={r} pathLength={1} className={anim("ring")} style={d(delay)}
          fill="none" stroke={stroke} strokeWidth={width}
        />
      ))}
      <path
        className={anim("ring")} pathLength={1} style={d(1.25)}
        d="M262 262 L286 190 L297 150 L310 96 L319 40"
        fill="none" stroke="#8A6A45" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
      />
      <circle className={anim("grow")} style={d(0.3)} cx="261" cy="261" r="9" fill="#9A4F2C" />
    </svg>
  );
}
