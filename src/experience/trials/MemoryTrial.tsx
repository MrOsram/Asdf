"use client";

import { faDigits } from "@/lib/format";

import { assetUrl } from "@/lib/site";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useJourney } from "../JourneyContext";
import { TrialFrame, type StatRow, type TrialPhase } from "./TrialFrame";
import { scoreTrial } from "@/lib/scoring";
import { sfx } from "@/lib/sfx";
import type { TrialResult } from "@/lib/types";

/* =========================================================================
   TRIAL 03 — SHORT-TERM MEMORY · "معبد حافظه"
   Four elemental lanterns fire in a sequence; you reproduce it exactly.
   Three levels × three attempts. Two correct reproductions clear a level;
   two failures inside a level end the trial. Speed only counts correct runs.
   ========================================================================= */

const PADS = [
  { kanji: "火", name: "آتش", color: "#d8452f", glow: "#f0654a" },
  { kanji: "月", name: "ماه", color: "#c9a44c", glow: "#eccd87" },
  { kanji: "水", name: "آب", color: "#46688f", glow: "#7ea4d0" },
  { kanji: "木", name: "درخت", color: "#7f9160", glow: "#a3b781" },
];

const LEVELS = [
  { name: "آسون", jp: "易", lengths: [3, 3, 4], on: 680, off: 300 },
  { name: "معمولی", jp: "中", lengths: [4, 5, 5], on: 560, off: 250 },
  { name: "سخت", jp: "難", lengths: [6, 6, 7], on: 480, off: 210 },
];

type GamePhase = "intro" | "show" | "input" | "feedback";

export function MemoryTrial() {
  const { recordTrial, next } = useJourney();
  const [frame, setFrame] = useState<TrialPhase>("brief");
  const [result, setResult] = useState<TrialResult | null>(null);
  const [stats, setStats] = useState<StatRow[]>([]);

  const [level, setLevel] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [levelsCleared, setLevelsCleared] = useState(0);
  const [seq, setSeq] = useState<number[]>([]);
  const [lit, setLit] = useState<number | null>(null);
  const [showIdx, setShowIdx] = useState(-1);
  const [entered, setEntered] = useState<number[]>([]);
  const [gp, setGp] = useState<GamePhase>("intro");
  const [outcome, setOutcome] = useState<"correct" | "wrong" | null>(null);

  const tally = useRef({
    correct: 0,
    attempts: 0,
    longest: 0,
    speedSum: 0,
    speedCount: 0,
  });
  const levelCorrect = useRef(0);
  const timers = useRef<number[]>([]);
  const inputStart = useRef(0);

  const clearTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const beginAttempt = useCallback((l: number, a: number) => {
    const len = LEVELS[l].lengths[a];
    setSeq(Array.from({ length: len }, () => Math.floor(Math.random() * 4)));
    setEntered([]);
    setOutcome(null);
    setLit(null);
    setShowIdx(-1);
    setGp("intro");
    clearTimers();
    later(() => setGp("show"), 1100);
  }, []);

  const finishRun = useCallback(
    (completed: boolean, passedOverride?: number) => {
      clearTimers();
      const st = tally.current;
      /* state may not have flushed yet when the final level clears */
      const passed = passedOverride ?? levelsCleared;
      const m = {
        maxLevelCompleted: passed,
        levelsPassed: passed,
        longestSequence: st.longest,
        correctAttempts: st.correct,
        attempts: st.attempts,
        accuracyPct: st.attempts ? Math.round((st.correct / st.attempts) * 100) : 0,
        reproduceSpeedPct: st.speedCount ? Math.round(st.speedSum / st.speedCount) : 0,
        completed: completed ? 1 : 0,
      };
      const base = { key: "memory" as const, metrics: m, completedAt: Date.now() };
      const r: TrialResult = { ...base, ...scoreTrial(base) };
      setStats([
        {
          label: "مرحله‌های ردشده",
          value: `${faDigits(passed)} از ۳`,
          tone: passed === 3 ? "moss" : "shu",
        },
        {
          label: "بالاترین درجه",
          value: passed === 0 ? "—" : `${LEVELS[passed - 1].name} ${LEVELS[passed - 1].jp}`,
          tone: "gold",
        },
        { label: "بلندترین الگوی به‌خاطرسپرده‌شده", value: `${faDigits(st.longest)} فانوس`, tone: "gold" },
        { label: "تلاش‌های درست", value: `${faDigits(st.correct)} از ${faDigits(st.attempts)}`, tone: "moss" },
        { label: "تلاش‌های اشتباه", value: faDigits(st.attempts - st.correct), tone: "shu" },
        { label: "دقت حافظه", value: `${faDigits(m.accuracyPct)}٪` },
        {
          label: "سرعت پاسخ‌گویی",
          value: `${faDigits(m.reproduceSpeedPct)}٪`,
          hint: "سرعتت هنگام واردکردن الگوی درست",
        },
        {
          label: "نتیجه",
          value: completed ? "معبد رو فتح کردی" : passed === 0 ? "راهرو اول" : `${LEVELS[passed - 1].name} رد شد`,
        },
      ]);
      setResult(r);
      recordTrial(r);
      setFrame("debrief");
    },
    [levelsCleared, recordTrial]
  );

  const start = () => {
    tally.current = { correct: 0, attempts: 0, longest: 0, speedSum: 0, speedCount: 0 };
    levelCorrect.current = 0;
    setLevel(0);
    setAttempt(0);
    setLevelsCleared(0);
    beginAttempt(0, 0);
    setFrame("play");
  };

  /* --- sequence playback ------------------------------------------------ */
  useEffect(() => {
    if (gp !== "show") return;
    clearTimers();
    let i = 0;
    const step = () => {
      if (i >= seq.length) {
        setLit(null);
        setShowIdx(-1);
        setGp("input");
        inputStart.current = performance.now();
        return;
      }
      const idx = seq[i];
      setShowIdx(i);
      setLit(idx);
      sfx.note(idx);
      later(() => {
        setLit(null);
        later(() => {
          i += 1;
          step();
        }, LEVELS[level].off);
      }, LEVELS[level].on);
    };
    step();
    return clearTimers;
  }, [gp, seq, level]);

  /* --- evaluation ------------------------------------------------------- */
  const resolve = useCallback(
    (ok: boolean) => {
      clearTimers();
      const st = tally.current;
      st.attempts += 1;
      const len = seq.length;

      if (ok) {
        st.correct += 1;
        st.longest = Math.max(st.longest, len);
        const limit = len * 1400 + 2600;
        const ms = performance.now() - inputStart.current;
        st.speedSum += Math.max(0, (1 - ms / limit) * 100);
        st.speedCount += 1;
        levelCorrect.current += 1;
        sfx.chime();
      } else {
        sfx.buzz();
      }

      setOutcome(ok ? "correct" : "wrong");
      setGp("feedback");

      later(() => {
        if (levelCorrect.current >= 2) {
          const cleared = level + 1;
          setLevelsCleared((c) => Math.max(c, cleared));
          if (cleared >= 3) {
            finishRun(true, 3);
            return;
          }
          levelCorrect.current = 0;
          setLevel(cleared);
          setAttempt(0);
          beginAttempt(cleared, 0);
          return;
        }
        if (attempt + 1 >= 3) {
          finishRun(false);
          return;
        }
        setAttempt(attempt + 1);
        beginAttempt(level, attempt + 1);
      }, 1300);
    },
    [seq, level, attempt, beginAttempt, finishRun]
  );

  const tap = (i: number) => {
    if (gp !== "input" || outcome) return;
    const idx = entered.length;
    setEntered((e) => [...e, i]);
    if (seq[idx] !== i) {
      resolve(false);
      return;
    }
    sfx.note(i);
    if (idx + 1 === seq.length) resolve(true);
  };

  const watching = gp === "show" || gp === "intro";

  return (
    <TrialFrame
      index={3}
      kanji="記"
      title="معبد حافظه"
      subtitle="چهار فانوس یکی‌یکی روشن می‌شن. ترتیبشون رو به خاطر بسپار و دقیقاً همون‌جوری انتخابشون کن. با دو بار پاسخ درست، از این مرحله رد می‌شی."
      rules={[
        "سه درجه داریم: آسون، معمولی و سخت؛ برای هرکدوم سه بار فرصت داری.",
        "با دو پاسخ درست از هر مرحله رد می‌شی؛ دو بار اشتباه هم آزمون رو تموم می‌کنه.",
        "هرچی جلوتر بری، الگوها طولانی‌تر می‌شن؛ از سه تا فانوس تا هفت‌تا.",
        "خوب حواست رو جمع کن؛ موقع پاسخ‌دادن دیگه راهنمایی‌ای نمی‌بینی.",
      ]}
      measures={["مرحله‌های ردشده", "بلندترین الگو", "درست", "اشتباه", "دقت"]}
      image={assetUrl("trial-temple.svg")}
      phase={frame}
      onStart={start}
      result={result}
      stats={stats}
      onContinue={() => next()}
    >
      {frame === "play" && (
        <div className="relative min-h-[calc(100vh-3rem)] md:min-h-[calc(100vh-52px)]">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${assetUrl("trial-temple.svg")})` }}
          />
          <div className="absolute inset-0 bg-ink/82" />

          <div className="relative mx-auto flex min-h-[calc(100vh-3rem)] max-w-4xl flex-col justify-center px-5 py-10 md:min-h-[calc(100vh-52px)] md:px-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="smallcaps text-gold">
                  {LEVELS[level].name} {LEVELS[level].jp} · تلاش {faDigits(attempt + 1)} از ۳
                </div>
                <div className="font-display mt-2 text-3xl font-extrabold text-washi md:text-4xl">
                  {watching
                    ? "به فانوس‌ها دقت کن"
                    : gp === "input"
                      ? "الگو رو تکرار کن"
                      : outcome === "correct"
                        ? "درست یادت موند"
                        : "ترتیب یادت رفت"}
                </div>
              </div>
              <div className="flex gap-6">
                <div>
                  <div className="smallcaps text-washi-faint">تعداد</div>
                  <div className="font-display tnum text-3xl font-bold text-washi">
                    {faDigits(seq.length)}
                  </div>
                </div>
                <div>
                  <div className="smallcaps text-washi-faint">ردشده</div>
                  <div className="font-display tnum text-3xl font-bold text-gold-bright">
                    {faDigits(levelsCleared)}/۳
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex gap-1.5">
              {LEVELS.map((l, li) => (
                <div key={l.name} className="flex-1">
                  <div className="h-1.5 w-full bg-washi/14">
                    <div
                      className="h-full bg-gradient-to-l from-gold to-shu transition-all duration-500"
                      style={{
                        width:
                          li < level
                            ? "100%"
                            : li === level
                              ? `${(attempt / 3) * 100}%`
                              : "0%",
                      }}
                    />
                  </div>
                  <div className="smallcaps mt-1 text-[10px] text-washi-faint">{l.name}</div>
                </div>
              ))}
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
              {PADS.map((p, i) => {
                const isLit = lit === i;
                const isEntered = gp === "input" && entered.includes(i);
                return (
                  <button
                    key={p.kanji}
                    onClick={() => tap(i)}
                    disabled={gp !== "input"}
                    aria-label={p.name}
                    className={`group relative aspect-square border-2 transition-all duration-150 md:aspect-[4/5] ${
                      gp === "input"
                        ? "cursor-pointer border-washi/25 hover:-translate-y-1"
                        : "cursor-default border-washi/12"
                    }`}
                    style={{
                      background: isLit
                        ? `radial-gradient(circle at 50% 42%, ${p.glow}, ${p.color} 72%)`
                        : "linear-gradient(180deg, rgba(22,26,33,0.95), rgba(8,9,11,0.95))",
                      boxShadow: isLit
                        ? `0 0 60px -6px ${p.glow}, inset 0 0 40px rgba(255,255,255,0.25)`
                        : isEntered
                          ? `inset 0 0 0 2px ${p.color}`
                          : "none",
                      transform: isLit ? "scale(1.05)" : "scale(1)",
                    }}
                  >
                    <span
                      className="font-display absolute inset-0 grid place-items-center text-5xl font-bold transition-colors md:text-7xl"
                      style={{ color: isLit ? "#08090b" : p.color }}
                    >
                      {p.kanji}
                    </span>
                    <span className="smallcaps absolute inset-x-0 bottom-2 text-[10px] text-washi-faint">
                      {p.name}
                    </span>
                    {isEntered && (
                      <span
                        className="absolute right-2 top-2 h-3 w-3 rounded-full"
                        style={{ background: p.glow }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-7 min-h-[52px] text-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${gp}-${showIdx}-${outcome}-${attempt}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                >
                  {gp === "intro" && (
                    <span className="smallcaps-lg text-gold">
                      {LEVELS[level].name} {LEVELS[level].jp} — {faDigits(seq.length)} فانوس
                    </span>
                  )}
                  {gp === "show" && (
                    <span className="smallcaps-lg tnum text-washi-dim">
                      {showIdx >= 0 ? `${showIdx + 1} / ${faDigits(seq.length)}` : "…"}
                    </span>
                  )}
                  {gp === "input" && (
                    <span className="smallcaps-lg tnum text-shu-bright">
                      {entered.length} / {faDigits(seq.length)}
                    </span>
                  )}
                  {gp === "feedback" && (
                    <span
                      className={`smallcaps-lg ${
                        outcome === "correct" ? "text-gold-bright" : "text-shu-bright"
                      }`}
                    >
                      {outcome === "correct" ? "الگو رو درست تکرار کردی" : "فانوس اشتباه رو زدی"}
                    </span>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}
    </TrialFrame>
  );
}
