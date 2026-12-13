"use client";

import { assetUrl } from "@/lib/site";
import { faDigits } from "@/lib/format";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useJourney } from "../JourneyContext";
import { TrialFrame, type StatRow, type TrialPhase } from "./TrialFrame";
import { useDrain } from "../ui/atoms";
import { scoreTrial } from "@/lib/scoring";
import { sfx } from "@/lib/sfx";
import type { TrialResult } from "@/lib/types";

/* =========================================================================
   TRIAL 02 — MATHEMATICAL INTELLIGENCE · "Mind of the Strategist"
   Six generated questions: 2 easy, 2 medium, 2 hard. Every sum is valid by
   construction (division is exact, subtraction stays positive), each has a
   hard time budget and four options. A wrong or timed-out answer never
   blocks progression — you always advance.
   ========================================================================= */

type Level = 1 | 2 | 3;

interface Q {
  text: string;
  answer: number;
  options: number[];
  level: Level;
  budget: number;
}

const BUDGET: Record<Level, number> = { 1: 15000, 2: 12000, 3: 10000 };
const LEVEL_NAME: Record<Level, string> = { 1: "آسون", 2: "معمولی", 3: "سخت" };

const ri = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const pick = <T,>(xs: T[]): T => xs[Math.floor(Math.random() * xs.length)];

function shuffle<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildOptions(answer: number, level: Level): number[] {
  const set = new Set<number>([answer]);
  const mag = Math.max(2, Math.round(Math.abs(answer) * (level === 1 ? 0.2 : 0.13)));
  const cands = shuffle([
    answer - mag,
    answer + mag,
    answer + mag * 2,
    answer - mag * 2,
    answer + mag * 3,
    answer - mag * 3,
    answer + 1,
    answer - 1,
    answer + mag + 3,
  ]);
  for (const c of cands) {
    if (set.size >= 4) break;
    if (c !== answer && c >= 0) set.add(c);
  }
  let g = 1;
  while (set.size < 4) set.add(answer + mag * (3 + g++));
  return shuffle([...set]);
}

function makeQuestion(level: Level): Q {
  let text = "";
  let answer = 0;

  if (level === 1) {
    if (Math.random() < 0.5) {
      const a = ri(12, 89);
      const b = ri(4, 39);
      text = `${a} + ${b}`;
      answer = a + b;
    } else {
      const a = ri(40, 99);
      const b = ri(5, a - 6);
      text = `${a} − ${b}`;
      answer = a - b;
    }
  } else if (level === 2) {
    if (Math.random() < 0.5) {
      const a = ri(6, 15);
      const b = ri(4, 12);
      text = `${a} × ${b}`;
      answer = a * b;
    } else {
      const b = ri(3, 12);
      const q = ri(4, 15);
      text = `${b * q} ÷ ${b}`;
      answer = q;
    }
  } else {
    const mode = pick(["mul-add", "group", "mul-sub"]);
    if (mode === "mul-add") {
      const a = ri(7, 15);
      const b = ri(6, 14);
      const c = ri(4, 45);
      text = `${a} × ${b} + ${c}`;
      answer = a * b + c;
    } else if (mode === "group") {
      const a = ri(12, 38);
      const b = ri(9, 30);
      const c = ri(3, 9);
      text = `(${a} + ${b}) × ${c}`;
      answer = (a + b) * c;
    } else {
      const a = ri(9, 18);
      const b = ri(6, 14);
      const c = ri(3, a * b - 8);
      text = `${a} × ${b} − ${c}`;
      answer = a * b - c;
    }
  }

  return { text, answer, options: buildOptions(answer, level), level, budget: BUDGET[level] };
}

function makeSet(): Q[] {
  return [
    makeQuestion(1),
    makeQuestion(1),
    makeQuestion(2),
    makeQuestion(2),
    makeQuestion(3),
    makeQuestion(3),
  ];
}

export function MathTrial() {
  const { recordTrial, next } = useJourney();
  const [phase, setPhase] = useState<TrialPhase>("brief");
  const [result, setResult] = useState<TrialResult | null>(null);
  const [stats, setStats] = useState<StatRow[]>([]);
  const [questions, setQuestions] = useState<Q[]>([]);
  const [qi, setQi] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [answered, setAnswered] = useState(false);

  const tally = useRef({ correct: 0, incorrect: 0, timeouts: 0, msSum: 0, msCount: 0, speedSum: 0, bestLevel: 0, answered: 0 });
  const startRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  const start = () => {
    tally.current = {
      correct: 0,
      incorrect: 0,
      timeouts: 0,
      msSum: 0,
      msCount: 0,
      speedSum: 0,
      bestLevel: 0,
      answered: 0,
    };
    setQuestions(makeSet());
    setQi(0);
    setChosen(null);
    setTimedOut(false);
    setAnswered(false);
    setPhase("play");
  };

  const finish = useCallback(() => {
    const t = tally.current;
    const m = {
      correct: t.correct,
      incorrect: t.incorrect,
      answered: t.answered,
      timedOut: t.timeouts,
      avgMs: t.msCount ? Math.round(t.msSum / t.msCount) : 0,
      speedSumPct: Math.round(t.speedSum),
      accuracyPct: Math.round((t.correct / 6) * 100),
      maxLevelCompleted: t.bestLevel,
    };
    const base = { key: "math" as const, metrics: m, completedAt: Date.now() };
    const r: TrialResult = { ...base, ...scoreTrial(base) };
    setStats([
      { label: "جواب‌های درست", value: `${faDigits(m.correct)} از ۶`, tone: "moss" },
      { label: "جواب‌های اشتباه یا بی‌پاسخ", value: faDigits(m.incorrect), tone: "shu" },
      {
        label: "میانگین زمان پاسخ",
        value: m.avgMs ? `${faDigits(m.avgMs)} میلی‌ثانیه` : "—",
        hint: "سؤال‌های بی‌پاسخ توی میانگین حساب نمی‌شن",
        tone: "gold",
      },
      { label: "دقت", value: `٪${faDigits(m.accuracyPct)}` },
      {
        label: "سخت‌ترین مرحلهٔ ردشده",
        value: m.maxLevelCompleted
          ? LEVEL_NAME[m.maxLevelCompleted as Level]
          : "—",
        tone: "gold",
      },
      { label: "سؤال‌های بی‌پاسخ", value: faDigits(m.timedOut) },
      { label: "ترکیب سؤال‌ها", value: "۲ آسون · ۲ معمولی · ۲ سخت" },
      { label: "تعداد سؤال‌ها", value: "۶" },
    ]);
    setResult(r);
    recordTrial(r);
    setPhase("debrief");
  }, [recordTrial]);

  const clearTimer = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const drainRef = useDrain(
    questions[qi]?.budget ?? 15000,
    phase === "play" && !answered,
    qi
  );

  const advance = useCallback(() => {
    if (qi + 1 >= 6) {
      finish();
      return;
    }
    setQi((i) => i + 1);
    setChosen(null);
    setTimedOut(false);
    setAnswered(false);
    sfx.tick();
  }, [qi, finish]);

  /* question clock */
  useEffect(() => {
    if (phase !== "play" || answered) return;
    const q = questions[qi];
    if (!q) return;
    startRef.current = performance.now();
    timerRef.current = window.setTimeout(() => {
      const t = tally.current;
      t.timeouts += 1;
      t.incorrect += 1;
      t.answered += 1;
      setTimedOut(true);
      setAnswered(true);
      sfx.buzz();
      window.setTimeout(advance, 1500);
    }, q.budget);
    return clearTimer;
  }, [phase, qi, questions, answered, advance]);

  const answer = (v: number) => {
    if (answered) return;
    clearTimer();
    const q = questions[qi];
    const ms = Math.round(performance.now() - startRef.current);
    const t = tally.current;
    t.answered += 1;
    t.speedSum += Math.max(0, (1 - ms / q.budget) * 100);
    t.msSum += ms;
    t.msCount += 1;
    if (v === q.answer) {
      t.correct += 1;
      if (q.level > t.bestLevel) t.bestLevel = q.level;
      sfx.chime();
    } else {
      t.incorrect += 1;
      sfx.buzz();
    }
    setChosen(v);
    setAnswered(true);
    window.setTimeout(advance, 1150);
  };

  const q = questions[qi];

  return (
    <TrialFrame
      kanji="ح"
      title="ذهن راهبردی"
      subtitle="شش سؤال پیش روته؛ دو تا آسون، دو تا معمولی و دو تا سخت. برای هرکدوم زمان محدودی داری. جواب بده و برو سراغ بعدی؛ یه اشتباه قرار نیست متوقفت کنه."
      rules={[
        "شش سؤال داریم: اول دو تا آسون، بعد دو تا معمولی و آخر هم دو تا سخت.",
        "برای سؤال‌های آسون ۱۵ ثانیه، معمولی ۱۲ ثانیه و سخت ۱۰ ثانیه وقت داری.",
        "یکی از چهار جواب رو انتخاب کن؛ حتی اگه اشتباه کنی یا وقتت تموم بشه، آزمون ادامه پیدا می‌کنه.",
        "هم دقتت مهمه هم سرعتت؛ پس عجله کن، ولی شانسی جواب نده.",
      ]}
      measures={["جواب درست", "جواب اشتباه", "زمان پاسخ", "دقت", "سخت‌ترین مرحله"]}
      image={assetUrl("trial-strategist.svg")}
      phase={phase}
      onStart={start}
      result={result}
      stats={stats}
      onContinue={() => next()}
    >
      {phase === "play" && q && (
        <div className="relative min-h-[calc(100dvh-3rem)] md:min-h-[calc(100dvh-52px)]">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${assetUrl("trial-strategist.svg")})` }}
          />
          <div className="absolute inset-0 bg-ink/78" />

          <div className="relative mx-auto flex min-h-[calc(100dvh-3rem)] max-w-4xl flex-col justify-center px-5 py-10 md:min-h-[calc(100dvh-52px)] md:px-10">
            {/* progress + timer */}
            <div className="flex items-end justify-between gap-6">
              <div className="min-h-12">
                <div className="smallcaps min-h-5 leading-5 text-gold">
                  سؤال {faDigits(qi + 1)} از ۶ · {LEVEL_NAME[q.level]}
                </div>
                <div className="mt-2 flex gap-1.5">
                  {Array.from({ length: 6 }, (_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 w-8 ${
                        i < qi
                          ? "bg-gold"
                          : i === qi
                            ? "bg-shu"
                            : "bg-washi/18"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="text-right">
                <div className="smallcaps text-washi-faint">زمان باقی‌مونده</div>
                <div className="font-display tnum min-w-[8ch] whitespace-nowrap text-2xl font-bold text-washi">
                  {faDigits((q.budget / 1000).toFixed(0))} ثانیه
                </div>
              </div>
            </div>

            {/* burning-down candle bar */}
            <div className="relative mt-3 h-[6px] w-full overflow-hidden bg-washi/12">
              <div
                ref={drainRef}
                className="absolute inset-0 h-full w-full bg-gradient-to-l from-gold via-shu to-shu-bright"
                style={{ transformOrigin: "right", transform: "scaleX(1)" }}
              />
            </div>

            {/* the problem */}
            <AnimatePresence mode="wait">
              <motion.div
                key={qi}
                initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -18, filter: "blur(6px)" }}
                transition={{ duration: 0.4 }}
                className="mt-10"
              >
                <div className="font-display tnum text-center text-[clamp(2.8rem,10vw,6rem)] leading-none font-extrabold text-washi">
                  {faDigits(q.text)}
                  <span className="mr-4 text-shu-bright">=</span>
                </div>

                <div className="mt-10 grid grid-cols-2 gap-3 md:gap-4">
                  {q.options.map((opt) => {
                    const isChosen = chosen === opt;
                    const isRight = answered && opt === q.answer;
                    const revealWrong = answered && isChosen && opt !== q.answer;
                    return (
                      <button
                        key={opt}
                        onClick={() => answer(opt)}
                        disabled={answered}
                        className={`font-display tnum relative flex h-20 items-center justify-center border text-2xl font-bold transition-all duration-200 md:h-28 md:text-4xl ${
                          isRight
                            ? "border-gold bg-gold/20 text-gold-bright"
                            : revealWrong
                              ? "border-shu bg-shu/20 text-shu-bright"
                              : answered
                                ? "border-washi/12 text-washi-faint"
                                : "border-washi/22 bg-ink-2/80 text-washi hover:-translate-y-1 hover:border-gold hover:bg-ink-3"
                        }`}
                      >
                        {faDigits(opt)}
                        {isRight && (
                          <span className="smallcaps absolute right-3 top-2 text-gold">✓</span>
                        )}
                        {revealWrong && (
                          <span className="smallcaps absolute right-3 top-2 text-shu-bright">✕</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-7 grid min-h-12 place-items-center text-center">
                  <AnimatePresence>
                    {answered && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className={`smallcaps-lg ${
                          timedOut
                            ? "text-shu-bright"
                            : chosen === q.answer
                              ? "text-gold-bright"
                              : "text-shu-bright"
                        }`}
                      >
                        {timedOut
                          ? "وقتت تموم شد"
                          : chosen === q.answer
                            ? "درست جواب دادی"
                            : `جواب درست: ${faDigits(q.answer)}`}
                      </motion.span>
                    )}
                    {!answered && (
                      <span className="smallcaps text-washi-faint">
                        یکی از جواب‌ها رو انتخاب کن
                      </span>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      )}
    </TrialFrame>
  );
}
