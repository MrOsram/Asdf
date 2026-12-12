"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { STAGE_FLOW, type Stage } from "@/lib/types";
import { useJourney } from "../JourneyContext";
import { sfx, setMuted, isMuted, unlockAudio } from "@/lib/sfx";

const CHAPTERS: Partial<Record<Stage, { jp: string; en: string }>> = {
  intro: { jp: "序章", en: "The Gate" },
  identity: { jp: "第一景", en: "Identity" },
  height: { jp: "第二景", en: "Stature" },
  weight: { jp: "第三景", en: "Weight" },
  reaction: { jp: "試練 一", en: "Trial I — Fruit & Shadow" },
  math: { jp: "試練 二", en: "Trial II — Mind of the Strategist" },
  memory: { jp: "試練 三", en: "Trial III — The Memory Temple" },
  focus: { jp: "試練 四", en: "Trial IV — Discipline of the Mind" },
  attention: { jp: "試練 五", en: "Trial V — The Unseen Blade" },
  reveal: { jp: "開示", en: "The Reveal" },
  register: { jp: "名簿", en: "The Register" },
  sealed: { jp: "完了", en: "Sealed" },
};

const TRIAL_STAGES: Stage[] = ["reaction", "math", "memory", "focus", "attention"];

function Petals() {
  const petals = useRef(
    Array.from({ length: 9 }, (_, i) => ({
      left: 4 + ((i * 37) % 92),
      dur: 15 + ((i * 7) % 12),
      delay: -(i * 2.3),
      scale: 0.5 + ((i % 4) * 0.22),
    }))
  ).current;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {petals.map((p, i) => (
        <span
          key={i}
          className="anim-petal absolute top-0 block h-2 w-2 rounded-[2px_10px_2px_10px] bg-shu/70"
          style={{
            left: `${p.left}%`,
            animationDuration: `${p.dur}s`,
            animationDelay: `${p.delay}s`,
            transform: `scale(${p.scale})`,
          }}
        />
      ))}
    </div>
  );
}

/** Fixed chrome: vertical tategaki rail + top HUD + film treatment. */
export function Chrome({ children }: { children: ReactNode }) {
  const { state, stageIndex, progress, go, reset } = useJourney();
  const [muted, setM] = useState(false);
  const chapter = CHAPTERS[state.stage] ?? CHAPTERS.intro!;
  const trialNo = TRIAL_STAGES.indexOf(state.stage);

  useEffect(() => setM(isMuted()), []);

  const toggleMute = () => {
    unlockAudio();
    const v = !muted;
    setMuted(v);
    setM(v);
  };

  return (
    <div className="relative min-h-screen bg-ink text-washi">
      {/* film treatment */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-50 grain" />
      <div aria-hidden className="pointer-events-none fixed inset-0 z-40 vignette" />
      <Petals />

      {/* ---------------------------------------------------- vertical rail */}
      <aside className="fixed left-0 top-0 z-30 hidden h-full w-16 flex-col items-center justify-between border-r border-washi/12 bg-ink-2/70 py-4 backdrop-blur-sm md:flex">
        <button
          onClick={() => go("intro")}
          className="group flex flex-col items-center gap-3"
          title="Return to the gate"
        >
          <span className="block h-6 w-6 rotate-45 border border-gold/70 transition group-hover:border-gold" />
          <span className="tategaki font-display text-[13px] tracking-[0.34em] text-washi/80 group-hover:text-gold-bright">
            LALAMOZ
          </span>
        </button>

        <div className="flex flex-col items-center gap-4">
          <span className="tategaki text-[10px] tracking-[0.4em] text-washi-faint">
            修行の道
          </span>
          <div className="relative h-40 w-px bg-washi/15">
            <motion.div
              className="absolute left-0 top-0 w-px bg-gradient-to-b from-gold to-shu"
              animate={{ height: `${progress * 100}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 24 }}
            />
            {TRIAL_STAGES.map((s, i) => {
              const idx = STAGE_FLOW.indexOf(s);
              const done = stageIndex > idx;
              const active = state.stage === s;
              return (
                <button
                  key={s}
                  onClick={() => (done || active) && go(s)}
                  title={`Trial ${i + 1}`}
                  className={`absolute -left-[5px] h-[11px] w-[11px] rotate-45 border transition ${
                    active
                      ? "border-shu-bright bg-shu shadow-[0_0_12px_rgba(240,101,74,0.9)]"
                      : done
                        ? "border-gold bg-gold/80"
                        : "border-washi/30 bg-ink"
                  }`}
                  style={{
                    top: `calc(${
                      ((i + 1) / (TRIAL_STAGES.length + 1)) * 100
                    }% - 5px)`,
                  }}
                  disabled={!done && !active}
                />
              );
            })}
          </div>
        </div>

        <div className="flex flex-col items-center gap-4">
          <button
            onClick={toggleMute}
            aria-label={muted ? "Unmute sound" : "Mute sound"}
            className="text-washi-faint transition hover:text-gold-bright"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M4 9v6h4l5 4V5L8 9H4z" />
              {muted ? (
                <path d="M17 9l4 6M21 9l-4 6" />
              ) : (
                <path d="M17 8.5a5 5 0 0 1 0 7" />
              )}
            </svg>
          </button>
          <button
            onClick={() => {
              if (
                window.confirm("Abandon this journey and begin again from the gate?")
              ) {
                reset();
                go("intro");
              }
            }}
            aria-label="Restart journey"
            className="text-washi-faint transition hover:text-shu-bright"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M3 12a9 9 0 1 0 3-6.7" />
              <path d="M3 4v5h5" />
            </svg>
          </button>
        </div>
      </aside>

      {/* ----------------------------------------------------------- top HUD */}
      <header className="fixed left-0 top-0 z-30 flex h-12 w-full items-center justify-between border-b border-white/[0.08] bg-ink/80 px-4 shadow-[0_8px_32px_rgba(0,0,0,.12)] backdrop-blur-xl md:left-16 md:h-[52px] md:w-[calc(100%-4rem)] md:px-7">
        <div className="flex min-w-0 items-center gap-3 md:gap-5">
          <div className="hidden items-center gap-2.5 sm:flex">
            <span className="grid h-7 w-7 rotate-45 place-items-center border border-gold/45"><span className="-rotate-45 font-display text-[10px] text-gold">拉</span></span>
            <span className="smallcaps whitespace-nowrap text-[9px] tracking-[0.2em] text-washi/65">LaLaMoz</span>
          </div>
          <span className="hidden h-4 w-px bg-washi/15 sm:block" />
          <span className="font-display text-[11px] tracking-[0.3em] text-shu-bright md:text-xs">
            {chapter.jp}
          </span>
          <span className="h-3 w-px bg-washi/20" />
          <AnimatePresence mode="wait">
            <motion.span
              key={chapter.en}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28 }}
              className="smallcaps truncate text-washi-dim"
            >
              {chapter.en}
            </motion.span>
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-3 md:gap-5">
          {trialNo >= 0 && (
            <span className="smallcaps hidden text-gold sm:inline">
              Trial {trialNo + 1} / {TRIAL_STAGES.length}
            </span>
          )}
          <div className="relative h-[3px] w-20 bg-washi/12 md:w-40">
            <motion.div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-gold via-shu to-shu-bright"
              animate={{ width: `${progress * 100}%` }}
              transition={{ type: "spring", stiffness: 130, damping: 26 }}
            />
          </div>
          <span className="tnum smallcaps text-washi-faint">
            {String(Math.round(progress * 100)).padStart(2, "0")}%
          </span>
        </div>
      </header>

      <main className="relative z-10 pt-12 md:pl-16 md:pt-[52px]">{children}</main>
    </div>
  );
}

/** Stage transition: a vermillion blade-cut sweeps across the screen. */
export function StageCut({ children }: { children: ReactNode }) {
  const { state } = useJourney();
  return (
    <AnimatePresence mode="wait">
      {/* opacity + y only: a lingering `filter` would force the whole stage
          (including game canvases) onto a composited layer every frame */}
      <motion.div
        key={state.stage}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

/** A single vermillion slash used as a section rule. */
export function SlashRule({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-washi/30 to-transparent" />
      <span className="h-[3px] w-10 -skew-x-[32deg] bg-shu" />
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-washi/30 to-transparent" />
    </div>
  );
}

export { sfx };
