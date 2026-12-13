// Simulated crowd, ported from prototype.html. Pure logic, no React.
// Swap this out for real Supabase data in build step 2/3.

export type Who = "sim" | "me";
export type Entry = { t: number; who: Who };
export type Chain = {
  text: string;
  key: string;
  appeal: number;
  start: number;
  starters: Entry[];
  riders: Entry[];
  shown: number;
};
export type Slot = "Trending" | "Rising" | "New";
export type FeedItem = { ch: Chain; slot: Slot };
export type Act =
  | { t: number; kind: "start"; ch: Chain }
  | { t: number; kind: "ride"; ch: Chain; idx: number };
export type Status = "boom" | "gain" | "fresh" | "flat";

export type Prompt = { q: string; c: [string, number, number][] };
export type World = {
  p: Prompt;
  rng: () => number;
  chains: Chain[];
  byKey: Map<string, Chain>;
  t: number;
  arrivals: number;
  acts: Act[];
  feedT: number;
  feed: FeedItem[];
};
export type Me =
  | { kind: "ride"; t: number; ch: Chain; idx: number; text: string; pos: number }
  | { kind: "start"; t: number; ch: Chain; text: string; others: number }
  | { kind: "miss"; t: number; text: "" };

export type Result = {
  kind: Me["kind"];
  text: string;
  prompt: string;
  score: number;
  pct: number;
  leader: boolean;
  total: number;
  starters: number;
};

export function mulberry32(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hash(s: string) {
  let h = 2166136261;
  for (const c of s) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
/** Matching rule: lowercase, trim, strip punctuation, collapse spaces. */
export const norm = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();

function pickW<T>(arr: T[], f: (x: T) => number, rng: () => number): T {
  let s = 0;
  const ws = arr.map((x) => {
    const v = Math.max(0, f(x));
    s += v;
    return v;
  });
  let r = rng() * s;
  for (let i = 0; i < arr.length; i++) {
    r -= ws[i];
    if (r <= 0) return arr[i];
  }
  return arr[arr.length - 1];
}

// [answer, how often people think of it alone, how catchy it is]
export const PROMPTS: Prompt[] = [
  { q: "Name a new colour", c: [["Sky blue", 8, 0.3], ["Midnight black", 3, 0.35], ["Ocean teal", 3, 0.4], ["Toast brown", 0.6, 0.75], ["Sad beige", 0.8, 0.8], ["Lava orange", 2, 0.5], ["Goblin green", 1, 0.85], ["Wet cardboard", 0.6, 0.9], ["Rainbow", 5, 0.2], ["Sunset", 6, 0.35], ["Mint", 4, 0.3], ["Oat milk", 0.8, 0.7]] },
  { q: "A better name for Monday", c: [["Funday", 8, 0.3], ["Moanday", 5, 0.55], ["Sunday 2", 1, 0.7], ["Doomsday", 2, 0.5], ["Mondon't", 0.7, 0.85], ["Blehday", 1, 0.6], ["Coffee Day", 2, 0.4], ["Sadurday", 0.8, 0.75], ["Day Zero", 1, 0.5], ["Monster Day", 1.5, 0.4]] },
  { q: "A word for when your phone dies at 1%", c: [["Betrayal", 4, 0.5], ["Phone grief", 0.8, 0.85], ["Batterycide", 0.6, 0.8], ["Blackout", 3, 0.35], ["Low battery panic", 1, 0.6], ["1% club", 1.5, 0.65], ["RIP", 5, 0.3], ["Unplugged", 2, 0.35], ["Percentrauma", 0.5, 0.75], ["Deadlined", 0.7, 0.7]] },
  { q: "The perfect group chat name", c: [["The Group Chat", 5, 0.2], ["Besties", 6, 0.25], ["The Squad", 5, 0.3], ["Chaos Central", 2, 0.5], ["Left on Read", 1, 0.75], ["Unhinged Committee", 0.8, 0.85], ["Muted", 1, 0.6], ["Meme Team", 3, 0.4], ["No Thoughts", 1, 0.65], ["One Brain Cell", 0.6, 0.8]] },
  { q: "What to shout when you win at anything", c: [["Let's go", 7, 0.3], ["Yes", 5, 0.2], ["GG", 5, 0.35], ["Easy", 4, 0.4], ["Get in", 3, 0.5], ["Built different", 1.5, 0.7], ["Main character", 1, 0.65], ["Cooked them", 0.8, 0.8], ["Ate", 1, 0.75], ["Unstoppable", 2, 0.35]] },
  { q: "Name a pet rock", c: [["Rocky", 8, 0.3], ["The Rock", 6, 0.35], ["Pebbles", 5, 0.4], ["Dwayne", 2, 0.6], ["Stoney", 3, 0.35], ["Gerald", 1, 0.8], ["Sir Rocksalot", 0.7, 0.85], ["Boulder", 2, 0.4], ["Kevin", 1.2, 0.75], ["Sedimental", 0.5, 0.9]] },
];
const ADJ = ["crunchy", "sleepy", "tiny", "haunted", "soggy", "electric", "grumpy", "velvet", "cosmic", "feral", "polite", "lukewarm", "spicy", "dusty", "loud", "secret"];
const NOUN = ["cloud", "toast", "goblin", "pigeon", "sock", "biscuit", "lamp", "pickle", "gremlin", "noodle", "spoon", "dragon", "teapot", "pebble", "wizard", "duck"];

export const WIN = 1440; // 24h chain clock, in minutes
const FRESHQ = 60; // fair-launch views (small-game size)

export const LEVELS: [string, string][] = [
  ["Stray", "Nobody copied you"],
  ["House Cat", "A few copycats"],
  ["Alley Cat", "A decent following"],
  ["Lynx", "Top 20%"],
  ["Panther", "Top 10%"],
  ["Tiger", "Top 5%"],
  ["Lion", "Top 1%"],
  ["Leader of the Pride", "Started a top chain"],
];

function recent(ch: Chain, t: number, win: number) {
  const a = ch.riders,
    x = t - win;
  let lo = 0,
    hi = a.length;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (a[m].t <= x) lo = m + 1;
    else hi = m;
  }
  return a.length - lo;
}

function addStart(w: World, text: string, appeal: number, t: number, who: Who) {
  const key = norm(text) || "?";
  let ch = w.byKey.get(key);
  if (!ch) {
    ch = { text, key, appeal, start: t, starters: [], riders: [], shown: 0 };
    w.chains.push(ch);
    w.byKey.set(key, ch);
  }
  ch.starters.push({ t, who });
  return ch;
}

export function getFeed(w: World, t: number): FeedItem[] {
  if (w.feedT === t) return w.feed;
  const cs = w.chains,
    out: FeedItem[] = [];
  let tr: Chain | null = null,
    tv = -1;
  for (const c of cs) {
    if (!c.riders.length) continue;
    const v = recent(c, t, 60) * 1e4 + c.riders.length;
    if (v > tv) {
      tv = v;
      tr = c;
    }
  }
  if (tr) out.push({ ch: tr, slot: "Trending" });
  let ri: Chain | null = null,
    rv = 0;
  for (const c of cs) {
    if (c === tr || c.riders.length < 2) continue;
    const v = recent(c, t, 45) / Math.sqrt(c.riders.length + 4);
    if (v > rv) {
      rv = v;
      ri = c;
    }
  }
  if (ri) out.push({ ch: ri, slot: "Rising" });
  const fr = cs.filter((c) => c.shown < FRESHQ && c !== tr && c !== ri);
  if (fr.length)
    out.push({
      ch: fr[fr.length - 1 - Math.floor(w.rng() * Math.min(fr.length, 25))],
      slot: "New",
    });
  let g = 0;
  while (out.length < 3 && out.length < cs.length && g++ < 30) {
    const c = cs[Math.floor(w.rng() * cs.length)];
    if (!out.some((o) => o.ch === c)) out.push({ ch: c, slot: "New" });
  }
  w.feedT = t;
  w.feed = out;
  return out;
}

const momentum = (c: Chain, t: number) =>
  (recent(c, t, 60) + 0.5) / (1 + c.riders.length * 0.04);

function simArrival(w: World, t: number) {
  const feed = getFeed(w, t);
  if (!feed.length || w.rng() < (feed.length < 2 ? 0.7 : 0.3)) {
    let ch: Chain;
    if (w.rng() < 0.75) {
      const c = pickW(w.p.c, (x) => x[1], w.rng);
      ch = addStart(w, c[0], c[2], t, "sim");
    } else
      ch = addStart(
        w,
        ADJ[Math.floor(w.rng() * ADJ.length)] + " " + NOUN[Math.floor(w.rng() * NOUN.length)],
        0.05 + w.rng() * 0.35,
        t,
        "sim",
      );
    w.acts.push({ t, kind: "start", ch });
  } else {
    for (const f of feed) f.ch.shown++;
    const f = pickW(
      feed,
      (f) => f.ch.appeal ** 2 * (0.3 + momentum(f.ch, t)) * (f.slot === "Rising" ? 1.2 : f.slot === "New" ? 0.9 : 1),
      w.rng,
    );
    f.ch.riders.push({ t, who: "sim" });
    w.acts.push({ t, kind: "ride", ch: f.ch, idx: f.ch.riders.length - 1 });
  }
  w.arrivals++;
}

export function runTo(w: World, T: number) {
  while (w.t < T) {
    w.t++;
    const n = w.rng() < 0.5 ? (w.rng() < 0.5 ? 1 : 3) : 2;
    for (let i = 0; i < n; i++) simArrival(w, w.t);
  }
}

type Scorable = Me | Act;
export function score(me: Scorable | null): number {
  if (!me || me.kind === "miss") return 0;
  const end = me.t + WIN,
    a = me.ch.riders;
  let n = 0;
  if (me.kind === "ride") {
    for (let i = me.idx + 1; i < a.length; i++) if (a[i].t <= end) n++;
    return n;
  }
  for (const r of a) if (r.t > me.t && r.t <= end) n++;
  return Math.floor(n / Math.max(1, me.ch.starters.length));
}

export function status(c: Chain, t: number): Status {
  const s = c.riders.length,
    r = recent(c, t, 60);
  if (s < 4 && t - c.start < 90) return "fresh";
  if (r >= Math.max(5, s * 0.17)) return "boom";
  if (r >= Math.max(1, s * 0.06)) return "gain";
  return s < 4 ? "fresh" : "flat";
}

/** Cumulative riders over the last 3 hours in 12 buckets, normalised 0..1. */
export function sparkData(c: Chain, t: number): number[] {
  const b = Array(12).fill(0);
  for (let i = c.riders.length - 1; i >= 0; i--) {
    const d = t - c.riders[i].t;
    if (d >= 180) break;
    b[11 - Math.floor(d / 15)]++;
  }
  let acc = 0;
  const cum = b.map((v) => (acc += v));
  const mx = Math.max(1, acc);
  return cum.map((v) => v / mx);
}

export function newWorld(p: Prompt, seed: number): World {
  return { p, rng: mulberry32(hash(p.q) ^ seed), chains: [], byKey: new Map(), t: 0, arrivals: 0, acts: [], feedT: -1, feed: [] };
}

export type Choice = { kind: "ride"; f: FeedItem } | { kind: "start"; text: string } | { kind: "miss" };

export function choose(w: World, c: Choice): Me {
  const T0 = w.t;
  if (c.kind === "ride") {
    const ch = c.f.ch;
    ch.riders.push({ t: T0, who: "me" });
    return { kind: "ride", t: T0, ch, idx: ch.riders.length - 1, text: ch.text, pos: ch.riders.length };
  }
  if (c.kind === "start") {
    const key = norm(c.text) || "?",
      before = w.byKey.get(key);
    const ch = addStart(w, c.text, before ? before.appeal : 0.3 + ((hash(key) % 1000) / 1000) * 0.6, T0, "me");
    return { kind: "start", t: T0, ch, text: ch.text, others: ch.starters.length - 1 };
  }
  return { kind: "miss", t: T0, text: "" };
}

export function finish(w: World, me: Me): Result {
  const s = score(me);
  const peers = w.acts.filter((a) => Math.abs(a.t - me.t) <= 120).map(score);
  const pct = peers.length
    ? ((peers.filter((x) => x < s).length + 0.5 * peers.filter((x) => x === s).length) / peers.length) * 100
    : 0;
  const top = [...w.chains].sort((a, b) => b.riders.length - a.riders.length).slice(0, 3);
  const leader = me.kind === "start" && top.includes(me.ch) && me.ch.starters[0].who === "me";
  const total = me.kind === "start" ? me.ch.riders.filter((r) => r.t > me.t && r.t <= me.t + WIN).length : 0;
  return {
    kind: me.kind,
    text: me.text,
    prompt: w.p.q,
    score: s,
    pct,
    leader,
    total,
    starters: me.kind === "start" ? me.ch.starters.length : 0,
  };
}

export function levelFor(results: Result[]): number {
  const tot = results.reduce((a, r) => a + r.score, 0);
  const avg = results.reduce((a, r) => a + r.pct, 0) / Math.max(1, results.length);
  let L = tot === 0 ? 0 : avg < 50 ? 1 : avg < 80 ? 2 : avg < 90 ? 3 : avg < 95 ? 4 : avg < 99 ? 5 : 6;
  if (results.some((r) => r.leader)) L = 7;
  return L;
}

export const clock = (m: number) => {
  const d = Math.floor(m / 1440),
    x = ((m % 1440) + 1440) % 1440,
    h = Math.floor(x / 60),
    mm = String(x % 60).padStart(2, "0");
  return `${h % 12 || 12}:${mm} ${h < 12 ? "am" : "pm"}${d > 0 ? " +1" : ""}`;
};
export const fmt = (n: number) => n.toLocaleString("en-GB");
