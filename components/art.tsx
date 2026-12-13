"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactElement } from "react";

export type Mood = "meh" | "smug" | "alert" | "happy" | "sad";

const INK = "#120a20";
const PINK = "#ff3d7f";
const EAR = "#ff8fb4";
const EYE = "#ffd84d";

/**
 * Copycat mascot: a deadpan black cat with heavy-lidded yellow eyes,
 * printed with a hot-pink offset shadow like a screen-printed poster.
 */
export function Mascot({
  mood = "meh",
  size = 180,
  crown = false,
  track = false,
  className = "",
  style,
}: {
  mood?: Mood;
  size?: number;
  crown?: boolean;
  track?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const id = useId().replace(/:/g, "");
  const ref = useRef<SVGSVGElement>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!track) return;
    const onMove = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height * 0.42);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 260);
      setLook({ x: (dx / d) * 4.5 * k, y: (dy / d) * 3 * k });
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [track]);

  // How far the upper eyelid drops over the eye (0 = wide open).
  const lid = { meh: 13, smug: 15, alert: 0, happy: 0, sad: 10 }[mood];
  const pupilRy = mood === "alert" ? 9 : 10;
  const pupilRx = mood === "alert" ? 7.5 : 4.2;
  const eye = (cx: number, side: 1 | -1) =>
    mood === "happy" ? (
      <path
        d={`M${cx - 14} ${100} Q${cx} ${84} ${cx + 14} ${100}`}
        stroke={EYE}
        strokeWidth={6}
        strokeLinecap="round"
        fill="none"
      />
    ) : (
      <g className="m-blink" style={{ transformOrigin: `${cx}px 96px` }}>
        <clipPath id={`${id}e${side}`}>
          <ellipse cx={cx} cy={96} rx={17} ry={14.5} />
        </clipPath>
        <g clipPath={`url(#${id}e${side})`}>
          <ellipse cx={cx} cy={96} rx={17} ry={14.5} fill={EYE} />
          <g className="m-pupil" style={{ transform: `translate(${look.x}px, ${look.y}px)` }}>
            <ellipse cx={cx + 1} cy={97} rx={pupilRx} ry={pupilRy} fill={INK} />
            <circle cx={cx + 5} cy={91} r={2.6} fill="#fff" />
          </g>
          {/* upper lid: tilted inward when sad, outward when smug */}
          <rect
            className="m-lid"
            x={cx - 22}
            y={60}
            width={44}
            height={21.5}
            fill={INK}
            style={{
              transform: `translateY(${lid}px) rotate(${mood === "sad" ? -side * 12 : mood === "smug" ? side * 6 : 0}deg)`,
              transformOrigin: `${cx}px 81px`,
            }}
          />
        </g>
      </g>
    );

  const mouth = {
    meh: <path d="M92 124 Q100 122 108 124" />,
    smug: <path d="M88 121 Q94 128 100 122 Q106 128 112 121" />,
    alert: <ellipse cx={100} cy={126} rx={4.5} ry={5.5} fill={INK} stroke="none" />,
    happy: <path d="M86 120 Q93 131 100 122 Q107 131 114 120" />,
    sad: <path d="M91 127 Q100 120 109 127" />,
  }[mood];

  return (
    <svg
      ref={ref}
      viewBox="0 0 200 230"
      width={size}
      height={(size * 230) / 200}
      className={`mascot mood-${mood} ${className}`}
      style={style}
      aria-hidden="true"
    >
      <defs>
        <g id={`${id}sil`}>
          <path
            className="m-tail"
            d="M140 205 C182 204 190 160 168 142 C160 135 166 122 178 124"
            fill="none"
            stroke="currentColor"
            strokeWidth={15}
            strokeLinecap="round"
          />
          <path
            d="M58 214 C36 212 36 170 54 142 C66 124 82 118 100 118 C118 118 134 124 146 142 C164 170 164 212 142 214 Z"
            fill="currentColor"
          />
          <path
            d="M42 84 L40 20 Q42 14 48 17 L92 44 Z M158 84 L160 20 Q158 14 152 17 L108 44 Z"
            fill="currentColor"
            strokeLinejoin="round"
          />
          <ellipse cx={100} cy={94} rx={64} ry={55} fill="currentColor" />
        </g>
      </defs>

      <g className="m-body">
        {/* pink offset print */}
        <use href={`#${id}sil`} color={PINK} transform="translate(-6 4)" />
        <use href={`#${id}sil`} color={INK} />

        {/* inner ears */}
        <path d="M51 66 L50 32 L80 50 Z M149 66 L150 32 L120 50 Z" fill={EAR} strokeLinejoin="round" />

        {/* chest tuft */}
        <path d="M88 150 L94 160 L100 150 L106 160 L112 150" stroke="#2a1d40" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />

        {/* paws */}
        <g fill={INK} stroke="#2a1d40" strokeWidth={2}>
          <ellipse cx={80} cy={212} rx={15} ry={9} />
          <ellipse cx={120} cy={212} rx={15} ry={9} />
        </g>
        <g stroke="#2a1d40" strokeWidth={2} strokeLinecap="round">
          <path d="M75 208v6M85 208v6M115 208v6M125 208v6" />
        </g>

        {/* face */}
        {(mood === "happy" || mood === "smug") && (
          <g fill={PINK} opacity={0.45}>
            <ellipse cx={60} cy={116} rx={9} ry={5} />
            <ellipse cx={140} cy={116} rx={9} ry={5} />
          </g>
        )}
        {eye(76, -1)}
        {eye(124, 1)}
        <path d="M94 110 L106 110 L100 117 Z" fill={EAR} stroke={EAR} strokeWidth={2.5} strokeLinejoin="round" />
        <g stroke="#f4e9ff" strokeWidth={3} strokeLinecap="round" fill="none">
          {mouth}
        </g>
        <g stroke="#f4e9ff" strokeOpacity={0.55} strokeWidth={1.6} strokeLinecap="round">
          <path d="M64 112 L20 104 M64 119 L18 122 M136 112 L180 104 M136 119 L182 122" />
        </g>

        {crown && (
          <g className="m-crown">
            <path
              d="M74 40 L76 8 L90 24 L100 2 L110 24 L124 8 L126 40 Z"
              fill={EYE}
              stroke="#b8860b"
              strokeWidth={2.5}
              strokeLinejoin="round"
            />
            <circle cx={100} cy={30} r={4} fill={PINK} />
          </g>
        )}
      </g>
    </svg>
  );
}

/** Small side-on cat for the parade. Walks in place. */
export function WalkCat({ me = false, tone = 0, delay = 0 }: { me?: boolean; tone?: number; delay?: number }) {
  const tones = ["#4a3a6e", "#5b4a80", "#6e5d92", "#3d2f5e", "#7a6aa0"];
  const fill = me ? PINK : tones[tone % tones.length];
  return (
    <svg viewBox="0 0 52 42" className={`wcat${me ? " me" : ""}`} style={{ animationDelay: `${delay}ms` }} aria-hidden="true">
      <g className="wc-bob" style={{ animationDelay: `${-delay % 600}ms` }}>
        <path className="wc-tail" d="M11 24 C2 22 1 10 8 7" stroke={fill} strokeWidth={4.5} strokeLinecap="round" fill="none" />
        <g fill={fill}>
          <rect className="wc-leg a" x={13} y={27} width={4.5} height={11} rx={2.2} />
          <rect className="wc-leg b" x={19} y={27} width={4.5} height={11} rx={2.2} />
          <rect className="wc-leg b" x={29} y={27} width={4.5} height={11} rx={2.2} />
          <rect className="wc-leg a" x={35} y={27} width={4.5} height={11} rx={2.2} />
          <ellipse cx={25} cy={25} rx={15} ry={8.5} />
          <circle cx={40} cy={16} r={8.5} />
          <path d="M33 11 L34 1 L39.5 8 Z M41 8 L47 1 L48 12 Z" strokeLinejoin="round" />
        </g>
        <circle cx={43.5} cy={15} r={1.9} fill={EYE} />
        {me && <path d="M35 4 L36 -3 L39 1 L41 -5 L43 1 L46 -3 L46.5 4 Z" fill={EYE} />}
      </g>
    </svg>
  );
}

/** Head-and-shoulders of a cat seen from behind, for the crowd. */
function BackCat({ x, y, s, fill, sway }: { x: number; y: number; s: number; fill: string; sway: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="crowd-cat" style={{ animationDelay: `${sway}ms` }}>
        <path d="M-26 40 C-26 18 -14 10 0 10 C14 10 26 18 26 40 Z" fill={fill} />
        <circle cx={0} cy={0} r={15} fill={fill} />
        <path d="M-13 -5 L-12 -22 L-3 -13 Z M13 -5 L12 -22 L3 -13 Z" fill={fill} strokeLinejoin="round" />
      </g>
    </g>
  );
}

/** Intro hero: a crowd of identical grey cats from behind, one pink cat turned to face you. */
export function CrowdScene() {
  const rows: { y: number; s: number; n: number; fill: string }[] = [
    { y: 52, s: 0.55, n: 11, fill: "#2d2148" },
    { y: 82, s: 0.7, n: 9, fill: "#3a2d5a" },
    { y: 118, s: 0.88, n: 7, fill: "#4c3d6e" },
    { y: 160, s: 1.1, n: 6, fill: "#5f5084" },
    { y: 210, s: 1.38, n: 5, fill: "#736597" },
  ];
  const cats: ReactElement[] = [];
  rows.forEach((r, ri) => {
    const gap = 340 / r.n;
    for (let i = 0; i < r.n; i++) {
      const off = ri % 2 ? gap / 2 : 0;
      const x = 10 + off + i * gap;
      // leave a gap where the standout cat stands
      if ((ri === 2 && i === 3) || (ri === 3 && i === 2)) continue;
      cats.push(<BackCat key={`${ri}-${i}`} x={x} y={r.y} s={r.s} fill={r.fill} sway={(ri * 7 + i * 13) * 97} />);
    }
  });
  return (
    <svg viewBox="0 0 360 260" className="crowd" role="img" aria-label="A crowd of grey cats facing away, and one pink cat turned to look at you">
      <defs>
        <pattern id="halftone" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="2.5" cy="2.5" r="0.9" fill="#ffffff" opacity="0.08" />
        </pattern>
        <linearGradient id="htfade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.1" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id="htmask">
          <rect width="360" height="260" fill="url(#htfade)" />
        </mask>
        <linearGradient id="crowdfade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.7" stopColor="#1a0f33" stopOpacity="0" />
          <stop offset="1" stopColor="#1a0f33" stopOpacity="1" />
        </linearGradient>
      </defs>
      {cats.slice(0, rows.slice(0, 2).reduce((a, r) => a + r.n, 0))}
      {/* the standout */}
      <g className="standout" transform="translate(156 110)">
        <path d="M-30 62 C-30 34 -16 24 0 24 C16 24 30 34 30 62 Z" fill={PINK} />
        <ellipse cx={0} cy={8} rx={21} ry={18} fill={PINK} />
        <path d="M-19 0 L-18 -22 L-5 -10 Z M19 0 L18 -22 L5 -10 Z" fill={PINK} strokeLinejoin="round" />
        <g className="standout-eyes">
          <ellipse cx={-8} cy={7} rx={5} ry={4.5} fill={EYE} />
          <ellipse cx={8} cy={7} rx={5} ry={4.5} fill={EYE} />
          <ellipse cx={-7.5} cy={7.5} rx={1.6} ry={3.4} fill={INK} />
          <ellipse cx={8.5} cy={7.5} rx={1.6} ry={3.4} fill={INK} />
        </g>
        <path d="M-2 14 L2 14 L0 16.5 Z" fill={INK} />
      </g>
      {cats.slice(rows.slice(0, 2).reduce((a, r) => a + r.n, 0))}
      <rect width="360" height="260" fill="url(#halftone)" mask="url(#htmask)" />
      <rect width="360" height="260" fill="url(#crowdfade)" />
    </svg>
  );
}

/** Night sky with moon and stars plus a rooftop skyline, fixed behind everything. */
export function NightBackdrop() {
  const stars = [
    [30, 40, 1.4], [80, 90, 1], [140, 30, 1.6], [200, 70, 1], [250, 24, 1.2], [320, 110, 1.4], [60, 150, 1], [180, 140, 1.2], [350, 50, 1], [110, 200, 1.1], [290, 180, 1],
  ];
  return (
    <div className="backdrop" aria-hidden="true">
      <svg className="sky" viewBox="0 0 360 260" preserveAspectRatio="xMidYMin slice">
        {stars.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#f6efe7" className="star" style={{ animationDelay: `${i * 410}ms` }} />
        ))}
        <circle cx="300" cy="58" r="26" fill="#f6efe7" opacity="0.9" />
        <circle cx="290" cy="52" r="5" fill="#e6dccf" opacity="0.9" />
        <circle cx="309" cy="68" r="3" fill="#e6dccf" opacity="0.9" />
      </svg>
      <svg className="roofs" viewBox="0 0 360 120" preserveAspectRatio="xMidYMax slice">
        <path d="M0 120V70h40V52h8v18h30V40l26-18 26 18v80z" fill="#140c27" />
        <path d="M120 120V60h60V30h14v30h40V80h50V48l28-14 28 14v72z" fill="#1b1135" />
        <path d="M330 120V66h30v54z" fill="#140c27" />
        <g fill={EYE}>
          <rect x="88" y="62" width="8" height="10" opacity="0.8" />
          <rect x="140" y="74" width="8" height="10" opacity="0.5" />
          <rect x="158" y="74" width="8" height="10" opacity="0.85" />
          <rect x="296" y="62" width="8" height="10" opacity="0.6" />
          <rect x="296" y="80" width="8" height="10" opacity="0.9" />
        </g>
        {/* two tiny eyes in a dark window */}
        <g className="window-eyes" fill={EYE}>
          <circle cx="234" cy="98" r="1.3" />
          <circle cx="239" cy="98" r="1.3" />
        </g>
      </svg>
    </div>
  );
}
