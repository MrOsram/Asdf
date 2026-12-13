"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { faDigits } from "@/lib/format";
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

export function TrialFrame({
  title,
  subtitle,
  rules,
  image,
  phase,
  onStart,
  result,
  stats,
  onContinue,
  children,
}: {
  title: string;
  subtitle: string;
  rules: string[];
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
      <section className="relative min-h-[calc(100dvh-3.5rem)] overflow-hidden md:min-h-[calc(100dvh-3.5rem)]">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, ease }}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${image})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-l from-ink via-ink/85 to-ink/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/60" />

        <div className="relative grid min-h-[calc(100dvh-3.5rem)] items-end gap-8 px-5 py-10 md:min-h-[calc(100dvh-3.5rem)] md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:items-center md:px-14 md:py-14">
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
          >
            <h2 className="font-display text-[clamp(2.2rem,6vw,4.4rem)] leading-[1.16] font-extrabold text-washi">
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
                className="btn-primary w-full sm:w-auto"
              >
                شروع آزمون <span aria-hidden>←</span>
              </button>
            </div>
          </motion.div>

          {/* rules */}
          <motion.div
            initial={{ opacity: 0, x: 26 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.14, ease }}
            className="panel cut-tr p-6"
          >
            <div className="smallcaps mb-4 text-gold">قانون‌های آزمون</div>
            <ol className="space-y-3">
              {rules.map((r, i) => (
                <li key={i} className="flex gap-3 text-sm leading-relaxed text-washi">
                  <span className="font-display mt-0.5 text-shu-bright">
                    {faDigits(i + 1)}
                  </span>
                  <span>{r}</span>
                </li>
              ))}
            </ol>
          </motion.div>
        </div>
      </section>
    );
  }

  /* -------------------------------------------------------------- play -- */
  if (phase === "play") {
    return (
      <section className="relative min-h-[calc(100dvh-3.5rem)] overflow-hidden md:min-h-[calc(100dvh-3.5rem)]">
        {children}
      </section>
    );
  }

  /* ------------------------------------------------------------ debrief - */
  const score = result?.score ?? 0;
  const R = 55;
  const circ = 2 * Math.PI * R;

  return (
    <section className="relative min-h-[calc(100dvh-3.5rem)] px-4 py-4 sm:px-5 md:px-10 md:py-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-4">
          <div className="smallcaps text-gold">نتیجهٔ آزمون آماده‌ست</div>
          <h2 className="font-display mt-1 text-[clamp(1.75rem,4vw,3rem)] leading-tight font-extrabold">
            {title}
          </h2>
        </div>

        <div className="panel grid gap-4 p-4 sm:grid-cols-[150px_minmax(0,1fr)] sm:items-center sm:p-5">
          <div className="relative mx-auto grid h-[140px] w-[140px] place-items-center">
            <svg aria-hidden="true" width="140" height="140" viewBox="0 0 140 140">
              <circle cx="70" cy="70" r={R} fill="none" stroke="#ede4d3" strokeOpacity="0.14" strokeWidth="9" />
              <motion.circle
                cx="70"
                cy="70"
                r={R}
                fill="none"
                stroke="url(#scoreGrad)"
                strokeWidth="9"
                strokeLinecap="round"
                transform="rotate(-90 70 70)"
                strokeDasharray={circ}
                initial={{ strokeDashoffset: circ }}
                animate={{ strokeDashoffset: circ - (circ * score) / 100 }}
                transition={{ duration: 1, ease, delay: 0.15 }}
              />
              <defs>
                <linearGradient id="scoreGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#c9a44c" />
                  <stop offset="100%" stopColor="#f0654a" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute text-center">
              <CountNumber value={score} className="font-display block text-4xl font-extrabold text-washi" duration={900} />
              <div className="smallcaps text-washi-faint">از ۱۰۰</div>
            </div>
          </div>

          <div className="grid min-w-0 grid-cols-2 gap-x-4">
            {stats.slice(0, 4).map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 + i * 0.05, duration: 0.35, ease }}
                className="min-w-0 border-b border-washi/10 py-2.5"
              >
                <div className="text-[11px] leading-snug text-washi-faint">{stat.label}</div>
                <div className={`font-display tnum mt-1 break-words text-lg font-bold sm:text-xl ${
                  stat.tone === "gold" ? "text-gold-bright" :
                  stat.tone === "shu" ? "text-shu-bright" :
                  stat.tone === "moss" ? "text-moss" : "text-washi"
                }`}>
                  {stat.value}
                </div>
                {stat.hint && <div className="mt-0.5 text-[11px] text-washi-faint">{stat.hint}</div>}
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mt-4 flex justify-start">
          <button onClick={onContinue} className="btn-primary w-full sm:w-auto">
            ادامهٔ مسیر <span aria-hidden>←</span>
          </button>
        </div>
      </div>
    </section>
  );
}
