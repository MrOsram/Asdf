"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { CountNumber, ease } from "../ui/atoms";
import { sfx } from "@/lib/sfx";
import type { TrialResult } from "@/lib/types";

export type TrialPhase = "brief" | "play" | "debrief";

export interface StatRow {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: "washi" | "gold" | "shu" | "moss";
}

const JP_NUM = ["一", "二", "三", "四", "五", "六"];

export function TrialFrame({
  index,
  kanji,
  title,
  subtitle,
  rules,
  measures,
  image,
  phase,
  onStart,
  result,
  stats,
  onContinue,
  children,
}: {
  index: number;
  kanji: string;
  title: string;
  subtitle: string;
  rules: string[];
  measures: string[];
  image: string;
  phase: TrialPhase;
  onStart: () => void;
  result: TrialResult | null;
  stats: StatRow[];
  onContinue: () => void;
  children?: ReactNode;
}) {
  /* ------------------------------------------------------------ briefing */
  if (phase === "brief") {
    return (
      <section className="relative min-h-[calc(100vh-3rem)] overflow-hidden md:min-h-[calc(100vh-52px)]">
        <motion.div
          initial={{ scale: 1.14, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease }}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${image})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/60" />

        <div className="relative grid min-h-[calc(100vh-3rem)] items-end gap-8 px-5 py-10 md:min-h-[calc(100vh-52px)] md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:items-center md:px-14 md:py-14">
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
          >
            <div className="flex items-center gap-4">
              <span className="font-display text-5xl text-shu">{kanji}</span>
                <span className="smallcaps text-gold">
                Trial {JP_NUM[index - 1]} · {index} of 5
              </span>
            </div>
            <h2 className="font-display mt-4 text-[clamp(2.2rem,6vw,4.4rem)] leading-[1] font-extrabold text-washi">
              {title}
            </h2>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-washi-dim md:text-base">
              {subtitle}
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <button
                onClick={() => {
                  sfx.gong();
                  onStart();
                }}
                className="btn-primary"
              >
                Begin Trial <span aria-hidden>→</span>
              </button>
              <span className="smallcaps self-center text-washi-faint">
                measurements are recorded
              </span>
            </div>
          </motion.div>

          {/* rules */}
          <motion.div
            initial={{ opacity: 0, x: 26 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.14, ease }}
            className="panel cut-tr p-6"
          >
            <div className="smallcaps mb-4 text-gold">Rules · 定め</div>
            <ol className="space-y-3">
              {rules.map((r, i) => (
                <li key={i} className="flex gap-3 text-sm leading-relaxed text-washi">
                  <span className="font-display mt-0.5 text-shu-bright">
                    {JP_NUM[i]}
                  </span>
                  <span>{r}</span>
                </li>
              ))}
            </ol>
            <div className="mt-6 border-t border-washi/12 pt-4">
              <div className="smallcaps mb-2 text-washi-faint">Recorded</div>
              <div className="flex flex-wrap gap-2">
                {measures.map((m) => (
                  <span
                    key={m}
                    className="border border-washi/18 px-2 py-1 text-[11px] tracking-wide text-washi-dim"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    );
  }

  /* -------------------------------------------------------------- play -- */
  if (phase === "play") {
    return (
      <section className="relative min-h-[calc(100vh-3rem)] overflow-hidden md:min-h-[calc(100vh-52px)]">
        {children}
      </section>
    );
  }

  /* ------------------------------------------------------------ debrief - */
  const score = result?.score ?? 0;
  const acc = result?.accuracy ?? 0;
  const spd = result?.speed ?? 0;
  const R = 66;
  const circ = 2 * Math.PI * R;

  return (
    <section className="relative min-h-[calc(100vh-3rem)] px-5 py-10 md:min-h-[calc(100vh-52px)] md:px-14 md:py-14">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(216,69,47,0.14),transparent_55%)]" />

      <div className="relative mx-auto max-w-6xl">
        <div className="flex items-baseline gap-4">
          <span className="font-display text-3xl text-shu">{kanji}</span>
          <span className="smallcaps text-gold">Trial recorded · 記録</span>
        </div>
        <h2 className="font-display mt-3 text-[clamp(1.9rem,5vw,3.4rem)] leading-tight font-extrabold">
          {title}
        </h2>

        <div className="mt-8 grid gap-7 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          {/* score plate */}
          <div className="panel cut-tr flex flex-col items-center justify-center gap-5 p-8">
            <div className="relative grid place-items-center">
              <svg width="164" height="164" viewBox="0 0 164 164">
                <circle cx="82" cy="82" r={R} fill="none" stroke="#ede4d3" strokeOpacity="0.14" strokeWidth="10" />
                <motion.circle
                  cx="82"
                  cy="82"
                  r={R}
                  fill="none"
                  stroke="url(#scoreGrad)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  transform="rotate(-90 82 82)"
                  strokeDasharray={circ}
                  initial={{ strokeDashoffset: circ }}
                  animate={{ strokeDashoffset: circ - (circ * score) / 100 }}
                  transition={{ duration: 1.3, ease, delay: 0.25 }}
                />
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#c9a44c" />
                    <stop offset="100%" stopColor="#f0654a" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute grid place-items-center text-center">
                <div>
                  <CountNumber
                    value={score}
                    className="font-display block text-5xl font-extrabold text-washi"
                    duration={1300}
                  />
                  <div className="smallcaps text-washi-faint">trial score</div>
                </div>
              </div>
            </div>

            <div className="grid w-full grid-cols-2 gap-4">
              <div className="border-l border-shu/60 pl-3">
                <div className="smallcaps text-washi-faint">Accuracy</div>
                <div className="font-display tnum text-2xl font-bold text-shu-bright">
                  {acc}%
                </div>
              </div>
              <div className="border-l border-gold/60 pl-3">
                <div className="smallcaps text-washi-faint">Speed</div>
                <div className="font-display tnum text-2xl font-bold text-gold-bright">
                  {spd}
                </div>
              </div>
            </div>
          </div>

          {/* measurements */}
          <div className="panel cut-bl p-7">
            <div className="smallcaps mb-4 text-gold">Measurements · 計測</div>
            <div className="grid gap-x-8 sm:grid-cols-2">
              {stats.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.05, duration: 0.45, ease }}
                  className="border-b border-washi/10 py-3"
                >
                  <div className="smallcaps text-washi-faint">{s.label}</div>
                  <div
                    className={`font-display tnum mt-1 text-2xl font-bold ${
                      s.tone === "gold"
                        ? "text-gold-bright"
                        : s.tone === "shu"
                          ? "text-shu-bright"
                          : s.tone === "moss"
                            ? "text-moss"
                            : "text-washi"
                    }`}
                  >
                    {s.value}
                  </div>
                  {s.hint && <div className="mt-0.5 text-[11px] text-washi-faint">{s.hint}</div>}
                </motion.div>
              ))}
            </div>

            <div className="mt-7 flex items-center justify-between gap-4">
              <p className="max-w-sm text-xs leading-relaxed text-washi-faint">
                Saved to your profile. Nothing here is estimated — every number
                came from this run.
              </p>
              <button onClick={onContinue} className="btn-primary">
                Next <span aria-hidden>→</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
