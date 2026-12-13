"use client";

import { faDigits } from "@/lib/format";

import { assetUrl } from "@/lib/site";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { useJourney } from "../JourneyContext";
import { TrialFrame, type StatRow, type TrialPhase } from "./TrialFrame";
import { useDrain } from "../ui/atoms";
import { scoreTrial } from "@/lib/scoring";
import { sfx } from "@/lib/sfx";
import type { TrialResult } from "@/lib/types";

/* =========================================================================
   TRIAL 05 — SELECTIVE ATTENTION (bonus) · "تیغهٔ تیزبین"
   Shadows and sealed targets cross the courtyard together. Strike only the
   gold seals: a wrong strike or a target you let pass both cost accuracy.
   25 seconds. Its accuracy and speed feed the Accuracy / Processing Speed
   axes rather than an axis of their own.
   ========================================================================= */

const DURATION = 25_000;

type Shade = {
  id: number;
  kind: "target" | "decoy";
  top: number;
  dur: number;
  born: number;
  enterAt: number;
  dir: 1 | -1;
  hit: boolean;
};

export function AttentionTrial() {
  const { recordTrial, next } = useJourney();
  const [frame, setFrame] = useState<TrialPhase>("brief");
  const [result, setResult] = useState<TrialResult | null>(null);
  const [stats, setStats] = useState<StatRow[]>([]);
  const [shades, setShades] = useState<Shade[]>([]);
  const [left, setLeft] = useState(DURATION / 1000);

  const tally = useRef({
    hits: 0,
    wrong: 0,
    missed: 0,
    lats: [] as number[],
  });
  const struckRef = useRef<Set<number>>(new Set());
  const drainRef = useDrain(DURATION, frame === "play", frame);

  const finish = useCallback(() => {
    const t = tally.current;
    const total = t.hits + t.wrong + t.missed;
    const avg = t.lats.length
      ? Math.round(t.lats.reduce((a, b) => a + b, 0) / t.lats.length)
      : 0;
    const m = {
      hits: t.hits,
      wrongTaps: t.wrong,
      missed: t.missed,
      accuracyPct: total ? Math.round((t.hits / total) * 100) : 0,
      avgTapMs: avg,
      bestTapMs: t.lats.length ? Math.round(Math.min(...t.lats)) : 0,
      durationMs: DURATION,
      completed: 1,
    };
    const base = { key: "attention" as const, metrics: m, completedAt: Date.now() };
    const r: TrialResult = { ...base, ...scoreTrial(base) };
    setStats([
      { label: "نشان‌های زده‌شده", value: faDigits(t.hits), tone: "moss" },
      { label: "برخورد اشتباه با سایه", value: faDigits(t.wrong), tone: "shu" },
      { label: "نشان‌های ازدست‌رفته", value: faDigits(t.missed), tone: "shu" },
      {
        label: "میانگین زمان واکنش",
        value: avg ? `${faDigits(avg)} میلی‌ثانیه` : "—",
        hint: "از ورود شکل به محوطه تا وقتی که می‌زنی",
        tone: "gold",
      },
      { label: "سریع‌ترین واکنش", value: t.lats.length ? `${faDigits(m.bestTapMs)} میلی‌ثانیه` : "—" },
      { label: "دقت", value: `${faDigits(m.accuracyPct)}٪` },
      { label: "تعداد شکل‌ها", value: faDigits(total) },
      {
        label: "نتیجه",
        value: m.accuracyPct >= 80 ? "تیغهٔ تیزبین" : m.accuracyPct >= 60 ? "دستت روونه" : "ضربه‌ها خطا رفت",
        tone: "gold",
      },
    ]);
    setResult(r);
    recordTrial(r);
    setShades([]);
    setFrame("debrief");
  }, [recordTrial]);

  const start = () => {
    tally.current = { hits: 0, wrong: 0, missed: 0, lats: [] };
    struckRef.current = new Set();
    setShades([]);
    setLeft(DURATION / 1000);
    setFrame("play");
  };

  /* ------------------------------------------------------- spawning ----- */
  useEffect(() => {
    if (frame !== "play") return;
    let cancelled = false;
    let id = 0;
    let spawnTimer = 0;

    const spawnOne = () => {
      if (cancelled) return;
      const dur = 3.0 + Math.random() * 1.7;
      const isTarget = Math.random() < 0.56;
      const shade: Shade = {
        id: id++,
        kind: isTarget ? "target" : "decoy",
        top: 14 + Math.random() * 62,
        dur,
        born: performance.now(),
        /* the figure becomes hittable ~14% into its crossing */
        enterAt: performance.now() + dur * 140,
        dir: Math.random() < 0.5 ? 1 : -1,
        hit: false,
      };
      setShades((s) => [...s, shade]);
      spawnTimer = window.setTimeout(spawnOne, 480 + Math.random() * 360);
    };

    spawnTimer = window.setTimeout(spawnOne, 400);

    const clock = window.setInterval(() => {
      setLeft((v) => Math.max(0, v - 0.25));
    }, 250);

    const endTimer = window.setTimeout(() => {
      if (!cancelled) finish();
    }, DURATION);

    return () => {
      cancelled = true;
      window.clearTimeout(spawnTimer);
      window.clearInterval(clock);
      window.clearTimeout(endTimer);
    };
  }, [frame, finish]);

  /* --------------------------------------------------------- actions ---- */
  const strike = (s: Shade) => {
    if (s.hit || frame !== "play" || struckRef.current.has(s.id)) return;
    struckRef.current.add(s.id);
    const now = performance.now();
    const t = tally.current;
    if (s.kind === "target") {
      t.hits += 1;
      t.lats.push(Math.max(0, now - s.enterAt));
      sfx.slice();
    } else {
      t.wrong += 1;
      sfx.buzz();
    }
    setShades((list) => list.map((x) => (x.id === s.id ? { ...x, hit: true } : x)));
    window.setTimeout(() => {
      setShades((list) => list.filter((x) => x.id !== s.id));
    }, 460);
  };

  const expire = (s: Shade) => {
    if (s.hit) return;
    if (s.kind === "target") tally.current.missed += 1;
    setShades((list) => list.filter((x) => x.id !== s.id));
  };

  return (
    <TrialFrame
      kanji="د"
      title="تیغهٔ تیزبین"
      subtitle="شکل‌های مختلف از جلوت رد می‌شن. نشان‌های طلایی رو بزن و بذار سایه‌ها رد بشن. هر ضربهٔ اشتباه از دقتت کم می‌کنه."
      rules={[
        "فقط شکل‌هایی رو بزن که نشان طلایی دارن.",
        "بذار همهٔ سایه‌ها رد بشن؛ زدنشون جریمه داره.",
        "اگه نشانی از محوطه رد بشه، خطا حساب می‌شه.",
        "بیست‌وپنج ثانیه وقت داری؛ مکث و فرصت دوباره‌ای در کار نیست.",
      ]}
      measures={["نشان‌های زده‌شده", "ضربه‌های اشتباه", "نشان‌های ازدست‌رفته", "زمان واکنش", "دقت"]}
      image={assetUrl("trial-attention.svg")}
      phase={frame}
      onStart={start}
      result={result}
      stats={stats}
      onContinue={() => next()}
    >
      {frame === "play" && (
        <div className="relative h-[calc(100dvh-3rem)] overflow-hidden md:h-[calc(100dvh-52px)]">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${assetUrl("trial-attention.svg")})` }}
          />
          <div className="absolute inset-0 bg-ink/55" />

          {/* HUD */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-30 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 p-4 md:flex md:justify-between md:p-6">
            <div className="grid min-w-0 grid-cols-3 gap-2 md:flex md:gap-7">
              <div>
                <div className="smallcaps min-h-6 leading-tight text-gold md:min-h-0">نشان‌ها</div>
                <div className="font-display tnum min-w-[3ch] text-3xl font-extrabold text-washi md:text-4xl">
                  {faDigits(tally.current.hits)}
                </div>
              </div>
              <div>
                <div className="smallcaps min-h-6 leading-tight text-washi-faint md:min-h-0">اشتباه</div>
                <div
                  className={`font-display tnum min-w-[3ch] text-3xl font-extrabold md:text-4xl ${
                    tally.current.wrong ? "text-shu-bright" : "text-washi-dim"
                  }`}
                >
                  {faDigits(tally.current.wrong)}
                </div>
              </div>
              <div>
                <div className="smallcaps min-h-6 leading-tight text-washi-faint md:min-h-0">ردشده</div>
                <div className="font-display tnum min-w-[3ch] text-3xl font-extrabold text-washi-dim md:text-4xl">
                  {faDigits(tally.current.missed)}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="smallcaps min-h-6 leading-tight text-washi-faint md:min-h-0">زمان</div>
              <div
                className={`font-display tnum min-w-[9ch] whitespace-nowrap text-3xl font-extrabold md:text-4xl ${
                  left <= 5 ? "text-shu-bright" : "text-washi"
                }`}
              >
                {faDigits(Math.ceil(left))} ثانیه
              </div>
            </div>
          </div>

          {/* drain */}
          <div className="pointer-events-none absolute inset-x-0 top-[84px] z-30 mx-4 h-[5px] overflow-hidden bg-washi/12 md:top-[68px] md:mx-6">
            <div
              ref={drainRef}
              className="h-full w-full bg-gradient-to-l from-gold via-shu to-shu-bright"
              style={{ transformOrigin: "right", transform: "scaleX(1)" }}
            />
          </div>

          {/* courtyard */}
          <div className="absolute inset-0 z-20">
            <AnimatePresence>
              {shades.map((s) => (
                <div
                  key={s.id}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    strike(s);
                  }}
                  onAnimationEnd={(e) => {
                    if (e.target === e.currentTarget) expire(s);
                  }}
                  className="absolute left-0 cursor-pointer select-none"
                  style={{
                    top: `${s.top}%`,
                    opacity: s.hit ? 0.1 : 1,
                    transition: "opacity .42s ease",
                    animation: `${s.dir === 1 ? "run-across" : "run-across-rev"} ${s.dur}s linear forwards`,
                    willChange: "transform",
                    touchAction: "manipulation",
                  }}
                  role="button"
                  aria-label={s.kind === "target" ? "نشان طلایی" : "سایه"}
                  tabIndex={-1}
                >
                  <div style={{ animation: "bob 1.15s ease-in-out infinite alternate" }}>
                    {s.kind === "target" ? (
                      <div className="relative grid h-16 w-16 place-items-center border-2 border-gold bg-gradient-to-br from-shu-bright to-shu-deep shadow-[0_0_28px_-4px_rgba(240,101,74,0.9)] md:h-20 md:w-20">
                        <span className="font-display text-3xl font-extrabold text-white md:text-4xl">
                          ن
                        </span>
                        <span className="absolute -bottom-1 smallcaps bg-gold px-1.5 py-0.5 text-[9px] font-bold text-ink">
                          seal
                        </span>
                      </div>
                    ) : (
                      <div className="relative h-20 w-14 md:h-24 md:w-16">
                        <div className="absolute inset-0 rounded-t-full bg-gradient-to-b from-ai-bright/40 via-[#12151b] to-[#05060900] shadow-[inset_0_0_20px_rgba(70,104,143,0.55)]" />
                        <div className="absolute left-1/2 top-6 h-1.5 w-1.5 -translate-x-2 rounded-full bg-ai-bright/80" />
                        <div className="absolute left-1/2 top-6 h-1.5 w-1.5 translate-x-1 rounded-full bg-ai-bright/80" />
                      </div>
                    )}
                  </div>
                  {s.hit && (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-0 grid place-items-center"
                      style={{ animation: "slash-pop .45s ease-out forwards" }}
                    >
                      <span
                        className="block h-24 w-[3px] rotate-45"
                        style={{
                          background:
                            s.kind === "target"
                              ? "linear-gradient(180deg,transparent,#fff,transparent)"
                              : "linear-gradient(180deg,transparent,#f0654a,transparent)",
                          boxShadow:
                            s.kind === "target"
                              ? "0 0 18px #eccd87"
                              : "0 0 18px #f0654a",
                        }}
                      />
                    </span>
                  )}
                </div>
              ))}
            </AnimatePresence>
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-5 z-30 text-center">
            <span className="smallcaps text-washi">
              نشان‌های <span className="text-gold-bright">طلایی</span> رو بزن · بذار{" "}
              <span className="text-ai-bright">سایه‌ها</span> رد بشن
            </span>
          </div>
        </div>
      )}
    </TrialFrame>
  );
}


