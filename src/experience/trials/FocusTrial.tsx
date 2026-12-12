"use client";

import { faDigits } from "@/lib/format";

import { assetUrl } from "@/lib/site";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useJourney } from "../JourneyContext";
import { TrialFrame, type StatRow, type TrialPhase } from "./TrialFrame";
import { useDrain } from "../ui/atoms";
import { scoreTrial } from "@/lib/scoring";
import { sfx } from "@/lib/sfx";
import type { TrialResult } from "@/lib/types";

/* =========================================================================
   TRIAL 04 — FOCUS & COGNITIVE CONTROL · "تمرکز ذهن"
   A Stroop interference task: the word spells one colour, the ink is
   another. You must name the INK. Five trials, 6 s each, randomised, with
   at least three incongruent (conflicting) items.
   ========================================================================= */

const INK = [
  { name: "قرمز", jp: "赤", hex: "#e2553c" },
  { name: "آبی", jp: "青", hex: "#5b83b8" },
  { name: "سبز", jp: "緑", hex: "#8fa56e" },
  { name: "زرد", jp: "黄", hex: "#d9b25c" },
];

const BUDGET = 6000;
const COUNT = 5;

interface Item {
  word: number;
  ink: number;
}

function makeItems(): Item[] {
  const items: Item[] = [];
  let guard = 0;
  while (items.length < COUNT && guard++ < 400) {
    const word = Math.floor(Math.random() * 4);
    const ink = Math.floor(Math.random() * 4);
    const incongruent = word !== ink;
    const soFar = items.filter((i) => i.word !== i.ink).length;
    const needMore = items.length + (COUNT - items.length) <= 3 ? true : false;
    void needMore;
    // require at least 3 incongruent overall
    if (!incongruent && soFar + (COUNT - items.length - 1) < 3) continue;
    if (items.some((i) => i.word === word && i.ink === ink)) continue;
    items.push({ word, ink });
  }
  while (items.length < COUNT) {
    items.push({ word: items.length % 4, ink: (items.length + 1) % 4 });
  }
  return items;
}

export function FocusTrial() {
  const { recordTrial, next } = useJourney();
  const [frame, setFrame] = useState<TrialPhase>("brief");
  const [result, setResult] = useState<TrialResult | null>(null);
  const [stats, setStats] = useState<StatRow[]>([]);

  const [items, setItems] = useState<Item[]>([]);
  const [idx, setIdx] = useState(0);
  const [answered, setAnswered] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);

  const tally = useRef({
    correct: 0,
    incorrect: 0,
    timeouts: 0,
    msSum: 0,
    msCount: 0,
    speedSum: 0,
    incongruent: 0,
  });
  const startRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const drainRef = useDrain(BUDGET, frame === "play" && !locked, idx);

  const finish = useCallback(() => {
    const t = tally.current;
    const m = {
      correct: t.correct,
      incorrect: t.incorrect,
      answered: COUNT,
      timedOut: t.timeouts,
      avgMs: t.msCount ? Math.round(t.msSum / t.msCount) : 0,
      speedSumPct: Math.round(t.speedSum),
      accuracyPct: Math.round((t.correct / COUNT) * 100),
      incongruentItems: t.incongruent,
    };
    const base = { key: "focus" as const, metrics: m, completedAt: Date.now() };
    const r: TrialResult = { ...base, ...scoreTrial(base) };
    setStats([
      { label: "جواب‌های درست", value: `${faDigits(t.correct)} از ${faDigits(COUNT)}`, tone: "moss" },
      { label: "جواب‌های اشتباه", value: faDigits(t.incorrect), tone: "shu" },
      {
        label: "میانگین زمان پاسخ",
        value: t.msCount ? `${faDigits(m.avgMs)} میلی‌ثانیه` : "—",
        tone: "gold",
        hint: "جواب‌های بی‌پاسخ توی میانگین حساب نمی‌شن",
      },
      { label: "دقت", value: `${faDigits(m.accuracyPct)}٪` },
      {
        label: "پاسخ در زمان محدود",
        value: `${faDigits(COUNT - t.timeouts)} از ${faDigits(COUNT)} پاسخ داده شد`,
        hint: `${faDigits(BUDGET / 1000)} ثانیه برای هر سؤال`,
      },
      { label: "بی‌پاسخ", value: faDigits(t.timeouts), tone: t.timeouts ? "shu" : "washi" },
      { label: "سؤال‌های با رنگ متناقض", value: `${faDigits(t.incongruent)} از ${faDigits(COUNT)}` },
      {
        label: "نتیجه",
        value: m.accuracyPct >= 80 ? "ذهن متمرکز" : m.accuracyPct >= 60 ? "خوب دوام آوردی" : "حواست پرت شد",
        tone: "gold",
      },
    ]);
    setResult(r);
    recordTrial(r);
    setFrame("debrief");
  }, [recordTrial]);

  const start = () => {
    tally.current = { correct: 0, incorrect: 0, timeouts: 0, msSum: 0, msCount: 0, speedSum: 0, incongruent: 0 };
    const set = makeItems();
    setItems(set);
    setIdx(0);
    setAnswered(null);
    setLocked(false);
    setFrame("play");
  };

  /* per-item clock */
  useEffect(() => {
    if (frame !== "play" || locked) return;
    const item = items[idx];
    if (!item) return;
    startRef.current = performance.now();
    timerRef.current = window.setTimeout(() => {
      const t = tally.current;
      t.timeouts += 1;
      t.incorrect += 1;
      setAnswered(-1);
      setLocked(true);
      sfx.buzz();
      window.setTimeout(advanceRef.current, 1400);
    }, BUDGET);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [frame, idx, items, locked]);

  const advanceRef = useRef<() => void>(() => {});
  advanceRef.current = () => {
    if (idx + 1 >= COUNT) {
      finish();
      return;
    }
    setIdx((i) => i + 1);
    setAnswered(null);
    setLocked(false);
    sfx.tick();
  };

  const answer = (inkIdx: number) => {
    if (locked) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    const item = items[idx];
    const ms = Math.round(performance.now() - startRef.current);
    const t = tally.current;
    t.msSum += ms;
    t.msCount += 1;
    t.speedSum += Math.max(0, (1 - ms / BUDGET) * 100);
    if (item.word !== item.ink) t.incongruent += 1;
    if (inkIdx === item.ink) {
      t.correct += 1;
      sfx.chime();
    } else {
      t.incorrect += 1;
      sfx.buzz();
    }
    setAnswered(inkIdx);
    setLocked(true);
    window.setTimeout(advanceRef.current, 1150);
  };

  const item = items[idx];
  const remaining = COUNT - idx;

  return (
    <TrialFrame
      index={4}
      kanji="心"
      title="تمرکز ذهن"
      subtitle="پنج کلمه می‌بینی که رنگ نوشته با معنی‌شون فرق داره. رنگ نوشته رو انتخاب کن، نه خود کلمه رو؛ اینجا ذهن ممکنه گولت بزنه."
      rules={[
        "پنج سؤال داری و برای هرکدوم شش ثانیه وقت.",
        "کلمه یه رنگ رو می‌گه، ولی خودش رنگ دیگه‌ای داره؛ رنگ نوشته رو انتخاب کن.",
        "همون رنگی رو بزن که واقعاً می‌بینی.",
        "با جواب اشتباه یا تموم‌شدن وقت هم می‌ری سؤال بعد؛ چیزی که مهمه دقته.",
      ]}
      measures={["درست", "اشتباه", "میانگین پاسخ", "دقت", "زمان محدود"]}
      image={assetUrl("trial-temple.svg")}
      phase={frame}
      onStart={start}
      result={result}
      stats={stats}
      onContinue={() => next()}
    >
      {frame === "play" && item && (
        <div className="relative min-h-[calc(100vh-3rem)] md:min-h-[calc(100vh-52px)]">
          {/* ink-wash field: no photo, this trial is purely typographic */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,#161a21_0%,#08090b_72%)]" />
          <motion.div
            aria-hidden
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(115deg, #ede4d3 0 1px, transparent 1px 22px)",
            }}
            animate={{ backgroundPositionX: [0, 22] }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
          />

          <div className="relative mx-auto flex min-h-[calc(100vh-3rem)] max-w-4xl flex-col justify-center px-5 py-10 md:min-h-[calc(100vh-52px)] md:px-10">
            <div className="flex items-end justify-between">
              <div>
                <div className="smallcaps text-gold">
                  سؤال {faDigits(idx + 1)} از {faDigits(COUNT)} · تمرکز
                </div>
                <div className="mt-2 flex gap-1.5">
                  {Array.from({ length: COUNT }, (_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 w-10 ${
                        i < idx ? "bg-gold" : i === idx ? "bg-shu" : "bg-washi/18"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="text-right">
                <div className="smallcaps text-washi-faint">زمان</div>
                <div className="font-display tnum text-2xl font-bold text-washi">
                  {faDigits((BUDGET / 1000).toFixed(0))} ثانیه
                </div>
              </div>
            </div>

            <div className="relative mt-3 h-[6px] w-full overflow-hidden bg-washi/12">
              <div
                ref={drainRef}
                className="absolute inset-0 h-full w-full bg-gradient-to-l from-gold via-shu to-shu-bright"
                style={{ transformOrigin: "right", transform: "scaleX(1)" }}
              />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.94, filter: "blur(8px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 1.06, filter: "blur(8px)" }}
                transition={{ duration: 0.34 }}
                className="mt-10"
              >
                <div className="text-center">
                  <div className="smallcaps text-washi-faint">
                    رنگ نوشته چیه؟
                  </div>
                  <div
                    className="font-display mt-4 text-[clamp(3.4rem,15vw,9rem)] leading-none font-extrabold tracking-[0.04em] uppercase transition-colors duration-200"
                    style={{ color: INK[item.ink].hex }}
                  >
                    {INK[item.word].name}
                  </div>
                  <div className="mt-3 font-display text-xl text-washi-dim">
                    {INK[item.word].jp} — به رنگ نوشته نگاه کن، نه خود کلمه
                  </div>
                </div>

                <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
                  {INK.map((c, i) => {
                    const chosen = answered === i;
                    const isTruth = locked && i === item.ink;
                    const wrongPick = locked && chosen && i !== item.ink;
                    return (
                      <button
                        key={c.name}
                        onClick={() => answer(i)}
                        disabled={locked}
                        className={`group flex items-center gap-3 border px-4 py-4 transition-all duration-200 md:justify-center ${
                          isTruth
                            ? "border-gold bg-gold/15"
                            : wrongPick
                              ? "border-shu bg-shu/15"
                              : locked
                                ? "border-washi/12 opacity-45"
                                : "border-washi/22 bg-ink-2/80 hover:-translate-y-1 hover:border-washi/60"
                        }`}
                      >
                        <span
                          className="h-7 w-7 shrink-0 border border-white/25"
                          style={{ background: c.hex }}
                        />
                        <span className="font-display text-lg font-bold text-washi">
                          {c.name}
                        </span>
                        {isTruth && (
                          <span className="smallcaps mr-auto text-gold md:mr-0">✓</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-7 min-h-[24px] text-center">
                  {locked && (
                    <motion.span
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`smallcaps-lg ${
                        answered === item.ink ? "text-gold-bright" : "text-shu-bright"
                      }`}
                    >
                      {answered === -1
                        ? "وقتت تموم شد"
                        : answered === item.ink
                          ? "آفرین، رنگ نوشته رو درست دیدی"
                          : `رنگ نوشته ${INK[item.ink].name} بود`}
                    </motion.span>
                  )}
                  {!locked && (
                    <span className="smallcaps text-washi-faint">
                      {faDigits(remaining)} سؤال مونده
                    </span>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      )}
    </TrialFrame>
  );
}
