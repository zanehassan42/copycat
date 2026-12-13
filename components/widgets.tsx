"use client";

import { useEffect, useRef, useState } from "react";
import { WalkCat } from "./art";
import { WIN } from "@/lib/sim";

/** Rolling odometer digits. Each digit is a 0-9 strip that slides. */
export function Odometer({ value, className = "" }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(value);
  const lastBump = useRef(0);
  useEffect(() => {
    if (value > prev.current && ref.current) {
      const now = performance.now();
      if (now - lastBump.current > 160) {
        lastBump.current = now;
        ref.current.animate(
          [{ transform: "scale(1)" }, { transform: "scale(1.09) rotate(-1.5deg)" }, { transform: "scale(1)" }],
          { duration: 220, easing: "cubic-bezier(.3,1.6,.5,1)" },
        );
      }
    }
    prev.current = value;
  }, [value]);

  const chars = value.toLocaleString("en-GB").split("");
  return (
    <span ref={ref} className={`odo ${className}`} aria-label={String(value)} role="text">
      {chars.map((c, i) => {
        const key = chars.length - i;
        if (!/\d/.test(c))
          return (
            <span key={`s${key}`} className="odo-sep" aria-hidden="true">
              {c}
            </span>
          );
        return (
          <span key={key} className="odo-d" aria-hidden="true">
            <span className="odo-col" style={{ transform: `translateY(${-Number(c) * 10}%)` }}>
              {"0123456789".split("").map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}

/** Floating "+N" bubbles that rise off the counter as copycats land. */
export function PlusFloaters({ value }: { value: number }) {
  const [items, setItems] = useState<{ id: number; n: number; x: number }[]>([]);
  const last = useRef(value);
  const lastT = useRef(0);
  const nid = useRef(0);
  useEffect(() => {
    const now = performance.now();
    if (value < last.current) last.current = value;
    if (value > last.current && now - lastT.current > 380) {
      const n = value - last.current;
      last.current = value;
      lastT.current = now;
      const id = ++nid.current;
      setItems((xs) => [...xs.slice(-5), { id, n, x: Math.random() * 60 - 10 }]);
      setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), 1100);
    }
  }, [value]);
  return (
    <span className="floaters" aria-hidden="true">
      {items.map((it) => (
        <span key={it.id} className="floater" style={{ left: `${it.x}%` }}>
          +{it.n}
        </span>
      ))}
    </span>
  );
}

/** Tiny 3-hour graph on feed cards; draws itself in. */
export function Spark({ data, color }: { data: number[]; color: string }) {
  const pts = data.map((v, i) => [4 + i * 7.2, 30 - v * 25] as const);
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `4,32 ${line} ${pts[pts.length - 1][0].toFixed(1)},32`;
  const [lx, ly] = pts[pts.length - 1];
  return (
    <svg className="spark" viewBox="0 0 88 34" aria-hidden="true">
      <polygon points={area} fill={color} opacity={0.18} />
      <polyline className="spark-line" points={line} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
      <circle className="spark-dot" cx={lx} cy={ly} r={3.6} fill={color} />
    </svg>
  );
}

/** 24-hour copycat graph for the fast-forward screen. */
export function Chart({ series }: { series: [number, number][] }) {
  const W = 340,
    H = 130;
  const max = Math.max(5, ...series.map((p) => p[1]));
  const pts = series.map(([x, y]) => [8 + (x / WIN) * (W - 16), H - 8 - (y / max) * (H - 22)] as const);
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const [lx, ly] = pts[pts.length - 1];
  return (
    <div className="chart">
      <div className="chart-plot">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="Your copycats over 24 hours">
        <defs>
          <linearGradient id="chartfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ff3d7f" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ff3d7f" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={8 + f * (W - 16)} x2={8 + f * (W - 16)} y1={10} y2={H - 8} stroke="#ffffff" strokeOpacity={0.07} strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
        ))}
        <polygon points={`8,${H - 8} ${line} ${lx.toFixed(1)},${H - 8}`} fill="url(#chartfill)" />
        <polyline points={line} fill="none" stroke="#ff3d7f" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="chart-dot" style={{ left: `${(lx / W) * 100}%`, top: `${(ly / H) * 100}%` }} />
      </div>
      <div className="chart-axis">
        <span>you</span>
        <span>+12h</span>
        <span>+24h</span>
      </div>
    </div>
  );
}

/** The parade: you (pink, crowned) at the front, copycats trotting behind. */
export function Parade({ score }: { score: number }) {
  const n = Math.min(42, Math.round(Math.sqrt(score) * 1.7));
  return (
    <div className="parade" aria-hidden="true">
      <div className="parade-row">
        <WalkCat me />
        {Array.from({ length: n }, (_, i) => (
          <WalkCat key={i} tone={(i * 7) % 5} delay={i * 37} />
        ))}
      </div>
    </div>
  );
}

/** Confetti/paw burst. Re-mount with a new key to fire again. */
export function Burst({ count = 22, colors = ["#ff3d7f", "#ffd84d", "#4aa8ff", "#3ddc84", "#f6efe7"] }: { count?: number; colors?: string[] }) {
  const [parts] = useState(() =>
    Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const d = 70 + Math.random() * 90;
      return {
        dx: Math.cos(a) * d,
        dy: Math.sin(a) * d - 30,
        r: Math.random() * 540 - 270,
        c: colors[i % colors.length],
        paw: i % 4 === 0,
        s: 0.7 + Math.random() * 0.7,
      };
    }),
  );
  return (
    <span className="burst" aria-hidden="true">
      {parts.map((p, i) => (
        <span
          key={i}
          className={p.paw ? "bp paw" : "bp"}
          style={{ "--dx": `${p.dx}px`, "--dy": `${p.dy}px`, "--r": `${p.r}deg`, "--s": p.s, color: p.c, background: p.paw ? "none" : p.c } as React.CSSProperties}
        >
          {p.paw ? <PawIcon /> : null}
        </span>
      ))}
    </span>
  );
}

export function PawIcon({ size = 14 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
      <ellipse cx="12" cy="16" rx="5.5" ry="4.5" />
      <ellipse cx="5" cy="10" rx="2.3" ry="3" />
      <ellipse cx="9.5" cy="5.5" rx="2.3" ry="3" />
      <ellipse cx="14.5" cy="5.5" rx="2.3" ry="3" />
      <ellipse cx="19" cy="10" rx="2.3" ry="3" />
    </svg>
  );
}

export function haptic(ms: number | number[] = 12) {
  try {
    navigator.vibrate?.(ms);
  } catch {}
}
