"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { CrowdScene, Mascot, NightBackdrop, type Mood } from "./art";
import { Burst, Chart, Odometer, Parade, PawIcon, PlusFloaters, Spark, haptic } from "./widgets";
import {
  LEVELS,
  PROMPTS,
  WIN,
  choose as simChoose,
  clock,
  finish as simFinish,
  fmt,
  getFeed,
  hash,
  levelFor,
  mulberry32,
  newWorld,
  runTo,
  score,
  sparkData,
  status,
  type Choice,
  type FeedItem,
  type Me,
  type Result,
  type Status,
  type World,
} from "@/lib/sim";

type Screen = "intro" | "play" | "ff" | "sum";
const TIME = 20_000;
const MILESTONES = [1, 10, 25, 50, 100, 250, 500, 1000, 2500];

const STAT: Record<Status, { label: string; color: string; icon: string }> = {
  boom: { label: "Exploding", color: "#ff3d7f", icon: "⇈" },
  gain: { label: "Gaining", color: "#3ddc84", icon: "↗" },
  fresh: { label: "Fresh", color: "#4aa8ff", icon: "✦" },
  flat: { label: "Flat", color: "#9a90ac", icon: "→" },
};

type CardView = { item: FeedItem; status: Status; spark: number[] };

export default function Game() {
  const [screen, setScreen] = useState<Screen>("intro");
  const [day, setDay] = useState(0);
  const [pi, setPi] = useState(0);
  const [results, setResults] = useState<Result[]>([]);
  const dayRng = useRef<() => number>(Math.random);
  const picks = useRef<number[]>([]);
  const world = useRef<World | null>(null);
  const me = useRef<Me | null>(null);
  const [round, setRound] = useState(0); // bumps per prompt to remount screens

  const startPrompt = useCallback((idx: number) => {
    const p = PROMPTS[picks.current[idx]];
    const w = newWorld(p, Math.floor(dayRng.current() * 1e9));
    runTo(w, 360 + Math.floor(w.rng() * 600));
    world.current = w;
    setPi(idx);
    setRound((r) => r + 1);
    setScreen("play");
  }, []);

  const newDay = useCallback(() => {
    const d = day + 1;
    setDay(d);
    dayRng.current = mulberry32(Date.now() ^ hash("day" + d));
    const ids = PROMPTS.map((_, i) => i).sort(() => dayRng.current() - 0.5);
    picks.current = ids.slice(0, 3);
    setResults([]);
    startPrompt(0);
  }, [day, startPrompt]);

  const onChoose = useCallback((c: Choice) => {
    if (!world.current) return;
    me.current = simChoose(world.current, c);
    setScreen("ff");
  }, []);

  const onDone = useCallback((r: Result) => setResults((rs) => [...rs, r]), []);
  const onNext = useCallback(() => {
    if (pi < 2) startPrompt(pi + 1);
    else setScreen("sum");
  }, [pi, startPrompt]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [screen, round]);

  return (
    <>
      <NightBackdrop />
      <div className="app">
        <TopBar day={day} screen={screen} pi={pi} results={results.length} />
        <main className="stage" key={`${screen}-${round}`}>
          {screen === "intro" && <Intro onPlay={newDay} />}
          {screen === "play" && world.current && <Play w={world.current} pi={pi} onChoose={onChoose} />}
          {screen === "ff" && world.current && me.current && (
            <FastForward w={world.current} me={me.current} last={pi === 2} onDone={onDone} onNext={onNext} />
          )}
          {screen === "sum" && <Summary day={day} results={results} onAgain={newDay} />}
        </main>
      </div>
    </>
  );
}

/* ───────────────────────── top bar ───────────────────────── */

function TopBar({ day, screen, pi, results }: { day: number; screen: Screen; pi: number; results: number }) {
  return (
    <header className="topbar">
      <div className="brand">
        <svg viewBox="0 0 40 34" className="brand-cat" aria-hidden="true">
          <path d="M5 30 L4 4 Q5 1 8 3 L17 10 Q20 9.3 23 10 L32 3 Q35 1 36 4 L35 30 Q20 37 5 30Z" fill="#ff3d7f" />
          <ellipse cx="14" cy="19" rx="3.6" ry="3.2" fill="#ffd84d" />
          <ellipse cx="26" cy="19" rx="3.6" ry="3.2" fill="#ffd84d" />
          <rect x="9.5" y="14" width="9" height="4.6" fill="#ff3d7f" />
          <rect x="21.5" y="14" width="9" height="4.6" fill="#ff3d7f" />
          <ellipse cx="14.4" cy="20" rx="1" ry="2" fill="#120a20" />
          <ellipse cx="26.4" cy="20" rx="1" ry="2" fill="#120a20" />
        </svg>
        <span>Copycat</span>
      </div>
      {screen === "intro" || day === 0 ? (
        <span className="chip">Daily · prototype</span>
      ) : (
        <div className="pips" aria-label={`Prompt ${Math.min(pi + 1, 3)} of 3`}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={`pip${i < results ? " done" : i === pi && screen !== "sum" ? " now" : ""}`} />
          ))}
          <span className="chip">Day {day}</span>
        </div>
      )}
    </header>
  );
}

/* ───────────────────────── intro ───────────────────────── */

function Intro({ onPlay }: { onPlay: () => void }) {
  return (
    <section className="intro">
      <div className="intro-art">
        <CrowdScene />
      </div>
      <h1 className="title">
        Get <span className="hot">copied</span>.
      </h1>
      <p className="lede">3 prompts. 20 seconds each. Start a trend or ride one.</p>
      <ol className="steps">
        <li>
          <span className="step-ico s1">✦</span>
          <b>Start</b>
          <small>be first</small>
        </li>
        <li>
          <span className="step-ico s2">
            <PawIcon size={20} />
          </span>
          <b>Ride</b>
          <small>join early</small>
        </li>
        <li>
          <span className="step-ico s3">⇈</span>
          <b>Get copied</b>
          <small>for 24h</small>
        </li>
      </ol>
      <div className="perch">
        <Mascot mood="smug" size={78} track className="perch-cat" />
        <button className="btn btn-big" onClick={() => { haptic(); onPlay(); }}>
          Play today
        </button>
      </div>
      <p className="fine">Prototype · a simulated crowd of ~3,000 players</p>
    </section>
  );
}

/* ───────────────────────── play ───────────────────────── */

function Play({ w, pi, onChoose }: { w: World; pi: number; onChoose: (c: Choice) => void }) {
  const T0 = w.t;
  const cards = useMemo<CardView[]>(
    () => getFeed(w, T0).map((item) => ({ item, status: status(item.ch, T0), spark: sparkData(item.ch, T0) })),
    [w, T0],
  );
  const [left, setLeft] = useState(TIME);
  const [picked, setPicked] = useState<number | "start" | null>(null);
  const [text, setText] = useState("");
  const textRef = useRef("");
  textRef.current = text;
  const locked = picked !== null;

  const lockIn = useCallback(
    (c: Choice, which: number | "start") => {
      setPicked(which);
      haptic([10, 40, 18]);
      setTimeout(() => onChoose(c), 820);
    },
    [onChoose],
  );

  useEffect(() => {
    if (locked) return;
    const end = performance.now() + left;
    let raf = 0;
    const tick = () => {
      const l = Math.max(0, end - performance.now());
      setLeft(l);
      if (l <= 0) {
        const v = textRef.current.trim();
        if (v) lockIn({ kind: "start", text: v }, "start");
        else onChoose({ kind: "miss" });
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locked]);

  const secs = Math.ceil(left / 1000);
  const urgent = secs <= 5 && !locked;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const v = text.trim();
    if (v && !locked) lockIn({ kind: "start", text: v }, "start");
  };

  return (
    <section className={`play${urgent ? " urgent" : ""}${locked ? " locked" : ""}`}>
      <div className="play-head">
        <span className="kicker">Prompt {pi + 1} of 3</span>
        <span className={`secs${urgent ? " hot" : ""}`} key={urgent ? secs : "calm"}>
          {secs}s
        </span>
      </div>
      <div className="prompt-row">
        <h2 className="prompt">{w.p.q}</h2>
        <Mascot mood={urgent ? "alert" : locked ? "happy" : "meh"} size={84} className="peek" />
      </div>
      <div className="timer" aria-hidden="true">
        <i style={{ transform: `scaleX(${left / TIME})` }} />
      </div>

      <h3 className="label">Ride a trend</h3>
      <div className="feed">
        {cards.map((c, i) => {
          const s = STAT[c.status];
          const state = picked === i ? " picked" : locked ? " dim" : "";
          return (
            <button
              key={c.item.ch.key}
              className={`card st-${c.status}${state}`}
              style={{ "--st": s.color, animationDelay: `${120 + i * 90}ms` } as React.CSSProperties}
              disabled={locked}
              onPointerDown={() => haptic(6)}
              onClick={() => lockIn({ kind: "ride", f: c.item }, i)}
              aria-label={`Ride ${c.item.ch.text}, ${s.label}`}
            >
              <span className="card-main">
                <span className="tag">
                  <span className="tag-ico">{s.icon}</span>
                  {s.label}
                </span>
                <b className="answer">{c.item.ch.text}</b>
              </span>
              <Spark data={c.spark} color={s.color} />
              {picked === i && (
                <>
                  <span className="stamp">
                    <PawIcon size={18} /> Riding!
                  </span>
                  <Burst />
                </>
              )}
            </button>
          );
        })}
      </div>

      <div className="or">
        <span>or start your own</span>
      </div>
      <form className={`startf${picked === "start" ? " picked" : ""}`} onSubmit={submit}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={40}
          autoComplete="off"
          autoCapitalize="sentences"
          enterKeyHint="go"
          placeholder="Type a new answer"
          aria-label="Your answer"
          disabled={locked}
        />
        <button className={`btn btn-start${text.trim() ? " ready" : ""}`} disabled={!text.trim() || locked}>
          {picked === "start" ? "Started!" : "Start it"}
        </button>
        {picked === "start" && <Burst />}
      </form>
      <p className="fine">
        {clock(T0)} · {fmt(w.arrivals)} players answered before you
      </p>
    </section>
  );
}

/* ───────────────────────── fast-forward ───────────────────────── */

function FastForward({
  w,
  me,
  last,
  onDone,
  onNext,
}: {
  w: World;
  me: Me;
  last: boolean;
  onDone: (r: Result) => void;
  onNext: () => void;
}) {
  const [s, setS] = useState(0);
  const [t, setT] = useState(me.t);
  const [series, setSeries] = useState<[number, number][]>([[0, 0]]);
  const [res, setRes] = useState<Result | null>(null);
  const [toast, setToast] = useState<{ n: number; id: number } | null>(null);
  const reported = useRef(false);

  useEffect(() => {
    // Safe to re-run (React strict mode): the world keeps its progress.
    const end = me.t + WIN;
    const ser: [number, number][] = [[0, 0]];
    let hit = 0;
    let raf = 0;
    const done = () => {
      const r = simFinish(w, me);
      setRes(r);
      if (!reported.current) {
        reported.current = true;
        onDone(r);
        haptic([20, 60, 20]);
      }
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || me.kind === "miss") {
      runTo(w, end);
      const v = score(me);
      ser.push([WIN, v]);
      setS(v);
      setT(end);
      setSeries(ser);
      done();
      return;
    }
    const step = () => {
      runTo(w, Math.min(w.t + 6, end));
      const v = score(me);
      ser.push([w.t - me.t, v]);
      setS(v);
      setT(w.t);
      setSeries(ser.slice());
      while (hit < MILESTONES.length && v >= MILESTONES[hit]) {
        const m = MILESTONES[hit++];
        if (v < (MILESTONES[hit] ?? Infinity)) {
          setToast({ n: m, id: Date.now() });
          haptic(15);
        }
      }
      if (w.t < end) raf = requestAnimationFrame(step);
      else done();
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const mood: Mood = res
    ? s === 0
      ? "sad"
      : res.pct >= 80
        ? "happy"
        : "smug"
    : toast && Date.now() - toast.id < 900
      ? "alert"
      : s > 0
        ? "smug"
        : "meh";

  const q = <q>{me.text}</q>;
  const headline =
    me.kind === "ride" ? (
      <>
        You rode {q} as <b>#{fmt(me.pos)}</b>
      </>
    ) : me.kind === "start" ? (
      me.others ? (
        <>
          You typed {q}, but <b>{fmt(me.others)}</b> thought of it alone. You split the credit.
        </>
      ) : (
        <>
          You started {q}. You&apos;re at the front.
        </>
      )
    ) : (
      <>Time ran out. No answer this round.</>
    );

  return (
    <section className="ff">
      <div className="play-head">
        <span className="kicker">{res ? "24 hours later" : "Fast-forwarding 24h"}</span>
        <span className="clock">{clock(t)}</span>
      </div>
      <p className="headline">{headline}</p>

      <div className="counter">
        <div className="counter-num">
          <Odometer value={s} />
          <PlusFloaters value={s} />
          {toast && <Burst key={toast.id} count={18} />}
        </div>
        <div className="counter-side">
          <Mascot mood={mood} size={88} crown={!!res?.leader} />
          <span className="counter-lbl">copycats</span>
        </div>
        {toast && (
          <div className="toast" key={toast.id}>
            <PawIcon size={14} /> {toast.n === 1 ? "First copycat!" : `${fmt(toast.n)} copycats!`}
          </div>
        )}
      </div>

      <Chart series={series} />
      <Parade score={s} />

      <div className={`verdict${res ? " in" : ""}`}>
        {res && <Verdict r={res} />}
        <button className="btn btn-big" disabled={!res} onClick={() => { haptic(); onNext(); }}>
          {last ? "See my level" : "Next prompt"}
        </button>
      </div>
    </section>
  );
}

function Verdict({ r }: { r: Result }) {
  const pct = Math.round(r.pct);
  if (r.kind === "miss") return <p>No answer, no copycats.</p>;
  return (
    <p>
      {r.kind === "ride" ? (
        <>
          <b>{fmt(r.score)}</b> joined after you.
        </>
      ) : r.starters > 1 ? (
        <>
          {fmt(r.total)} copied it, split {r.starters} ways. You keep <b>{fmt(r.score)}</b>.
        </>
      ) : (
        <>
          <b>{fmt(r.score)}</b> copied you. All yours.
        </>
      )}{" "}
      Beat <b>{pct}%</b> of players that hour.
      {r.leader && <span className="leader-note"> One of the day&apos;s 3 biggest chains!</span>}
    </p>
  );
}

/* ───────────────────────── summary ───────────────────────── */

function Summary({ day, results, onAgain }: { day: number; results: Result[]; onAgain: () => void }) {
  const L = levelFor(results);
  const tot = results.reduce((a, r) => a + r.score, 0);
  const [shown, setShown] = useState(0);
  const [copied, setCopied] = useState<"" | "ok" | "fail">("");

  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const tick = () => {
      const k = Math.min(1, (performance.now() - t0) / 1400);
      setShown(Math.round(tot * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    haptic([15, 50, 15, 50, 30]);
    return () => cancelAnimationFrame(raf);
  }, [tot]);

  const share =
    `COPYCAT · Day ${day}\n` +
    results
      .map(
        (r, i) =>
          `${i + 1}. ${r.kind === "miss" ? "Missed" : `${r.kind === "start" ? "Started" : "Rode"} "${r.text}" · ${fmt(r.score)} 🐈‍⬛`}`,
      )
      .join("\n") +
    `\nLevel: ${LEVELS[L][0]}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(share);
      setCopied("ok");
      haptic(12);
    } catch {
      setCopied("fail");
    }
  };

  const mood: Mood = L === 0 ? "sad" : L >= 3 ? "happy" : "smug";

  return (
    <section className="sum">
      <div className="badge">
        <div className="rays" aria-hidden="true" />
        <Mascot mood={mood} size={150} crown={L >= 6} className="badge-cat" />
        <span className="kicker">Today&apos;s level</span>
        <h2 className="lvl">{LEVELS[L][0]}</h2>
        <p className="lvl-sub">
          <b>{fmt(shown)}</b> copycats · {LEVELS[L][1]}
        </p>
        {L >= 3 && <Burst count={28} />}
      </div>

      <div className="rows">
        {results.map((r, i) => (
          <div className="row" key={i} style={{ animationDelay: `${300 + i * 120}ms` }}>
            <span className="row-n">{i + 1}</span>
            <span className="row-main">
              <small>{r.prompt}</small>
              <span>
                {r.kind === "miss" ? (
                  <em>Missed</em>
                ) : (
                  <>
                    <span className={`kind k-${r.kind}`}>{r.kind === "start" ? "Started" : "Rode"}</span> {r.text}
                  </>
                )}
              </span>
            </span>
            <b className="row-score">
              {fmt(r.score)}
              <PawIcon size={13} />
            </b>
          </div>
        ))}
      </div>

      <h3 className="label">The ladder</h3>
      <ol className="ladder">
        {LEVELS.map((l, i) => (
          <li key={l[0]} className={i === L ? "on" : i < L ? "past" : ""}>
            <span>{l[0]}</span>
            <small>{l[1]}</small>
          </li>
        )).reverse()}
      </ol>

      <h3 className="label">Share</h3>
      <pre className="share">{share}</pre>
      <div className="acts">
        <button className="btn btn-big" onClick={copy}>
          {copied === "ok" ? "Copied!" : copied === "fail" ? "Select the text instead" : "Copy share card"}
        </button>
        <button className="btn ghost" onClick={() => { haptic(); onAgain(); }}>
          Play another day
        </button>
      </div>
    </section>
  );
}
