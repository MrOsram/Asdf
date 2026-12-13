"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { faDigits } from "@/lib/format";
import { STAGE_FLOW, type Stage } from "@/lib/types";
import { useJourney } from "../JourneyContext";
import { sfx, setMuted, isMuted, unlockAudio } from "@/lib/sfx";

const TRIAL_STAGES: Stage[] = ["reaction", "math", "memory", "focus", "attention"];

function Petals() {
  const petals = useRef(Array.from({ length: 7 }, (_, index) => ({
    left: 5 + ((index * 37) % 90), duration: 17 + ((index * 7) % 12), delay: -(index * 2.3), scale: 0.5 + ((index % 4) * 0.2),
  }))).current;
  return <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">{petals.map((petal, index) => <span key={index} className="anim-petal absolute top-0 block h-2 w-2 rounded-[2px_10px_2px_10px] bg-shu/55" style={{ left: `${petal.left}%`, animationDuration: `${petal.duration}s`, animationDelay: `${petal.delay}s`, transform: `scale(${petal.scale})` }} />)}</div>;
}

export function Chrome({ children }: { children: ReactNode }) {
  const { state, stageIndex, progress, go, back, reset } = useJourney();
  const [muted, setMutedState] = useState(false);
  const trialIndex = TRIAL_STAGES.indexOf(state.stage);

  useEffect(() => setMutedState(isMuted()), []);

  const toggleMute = () => {
    unlockAudio();
    const nextMuted = !muted;
    setMuted(nextMuted);
    setMutedState(nextMuted);
  };

  const restart = () => {
    if (window.confirm("می‌خوای مسیر رو پاک کنی و از اول شروع کنی؟")) {
      reset();
      go("intro");
    }
  };

  return (
    <div className="relative h-dvh overflow-hidden bg-ink text-washi">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 grain" />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 vignette" />
      <Petals />

      <aside className="fixed right-0 top-0 z-30 hidden h-full w-16 flex-col items-center justify-between border-l border-white/[0.08] bg-ink-2/75 py-4 backdrop-blur-sm md:flex">
        <button onClick={() => go("intro")} className="group flex flex-col items-center gap-3" title="برگشت به دروازهٔ شروع">
          <span className="grid h-7 w-7 rotate-45 place-items-center border border-gold/55 transition group-hover:border-gold"><span className="-rotate-45 font-display text-[10px] text-gold">ل</span></span>
          <span className="font-display text-center text-[11px] text-washi/80 group-hover:text-gold-bright">لالاموز</span>
        </button>

        <div className="flex flex-col items-center gap-4">
          <span className="text-center text-[10px] text-washi-faint">مسیر تو</span>
          <div className="relative h-40 w-px bg-washi/15">
            <motion.div className="absolute right-0 top-0 w-px bg-gradient-to-b from-gold to-shu" animate={{ height: `${progress * 100}%` }} transition={{ type: "spring", stiffness: 120, damping: 24 }} />
            {TRIAL_STAGES.map((stage, index) => {
              const stagePosition = STAGE_FLOW.indexOf(stage);
              const completed = stageIndex > stagePosition;
              const active = state.stage === stage;
              return (
                <button
                  key={stage}
                  onClick={() => (completed || active) && go(stage)}
                  title={`آزمون ${faDigits(index + 1)}`}
                  aria-label={`رفتن به آزمون ${faDigits(index + 1)}`}
                  aria-current={active ? "step" : undefined}
                  disabled={!completed && !active}
                  className="absolute -right-3 grid h-6 w-6 place-items-center disabled:cursor-not-allowed"
                  style={{ top: `calc(${((index + 1) / (TRIAL_STAGES.length + 1)) * 100}% - 12px)` }}
                >
                  <span aria-hidden="true" className={`h-[11px] w-[11px] rotate-45 border transition ${active ? "border-shu-bright bg-shu shadow-[0_0_12px_rgba(240,101,74,0.9)]" : completed ? "border-gold bg-gold/80" : "border-washi/30 bg-ink"}`} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col items-center gap-4">
          <button onClick={toggleMute} aria-label={muted ? "روشن کردن صدا" : "بی‌صدا کردن"} title={muted ? "روشن کردن صدا" : "بی‌صدا کردن"} className="grid h-12 w-12 place-items-center rounded-full text-washi-faint transition hover:bg-white/[0.06] hover:text-gold-bright">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" />{muted ? <path d="M17 9l4 6M21 9l-4 6" /> : <path d="M17 8.5a5 5 0 0 1 0 7" />}</svg>
          </button>
          <button onClick={restart} aria-label="شروع دوباره" title="شروع دوباره" className="grid h-12 w-12 place-items-center rounded-full text-washi-faint transition hover:bg-white/[0.06] hover:text-shu-bright">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></svg>
          </button>
        </div>
      </aside>

      <header className="fixed right-0 top-0 z-30 flex h-12 w-full items-center justify-between border-b border-white/[0.08] bg-ink/80 px-4 shadow-[0_8px_32px_rgba(0,0,0,.12)] backdrop-blur-xl md:right-16 md:h-[52px] md:w-[calc(100%-4rem)] md:px-7">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3 md:gap-5">
          <button
            onClick={back}
            disabled={stageIndex <= 0}
            aria-label="رفتن به گام قبلی"
            title="گام قبلی"
            className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/10 text-washi-dim transition hover:border-gold/45 hover:text-washi disabled:cursor-not-allowed disabled:opacity-35 md:hidden"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
          </button>
          <div className="flex items-center gap-2.5"><span className="grid h-7 w-7 rotate-45 place-items-center border border-gold/45"><span className="-rotate-45 font-display text-[10px] text-gold">ل</span></span><span className="smallcaps hidden whitespace-nowrap text-[9px] tracking-[0.16em] text-washi/65 sm:inline">لالاموز</span></div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3 md:gap-5">
          <div className="flex items-center gap-0.5 md:hidden">
            <button onClick={toggleMute} aria-label={muted ? "روشن کردن صدا" : "بی‌صدا کردن"} title={muted ? "روشن کردن صدا" : "بی‌صدا کردن"} className="grid h-12 w-12 place-items-center rounded-full text-washi-faint transition hover:bg-white/[0.06] hover:text-gold-bright">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" />{muted ? <path d="m17 9 4 6m0-6-4 6" /> : <path d="M17 8.5a5 5 0 0 1 0 7" />}</svg>
            </button>
            <button onClick={restart} aria-label="شروع دوباره" title="شروع دوباره" className="grid h-12 w-12 place-items-center rounded-full text-washi-faint transition hover:bg-white/[0.06] hover:text-shu-bright">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></svg>
            </button>
          </div>
          {trialIndex >= 0 && <span className="smallcaps hidden text-gold sm:inline">آزمون {faDigits(trialIndex + 1)} از {faDigits(TRIAL_STAGES.length)}</span>}
          <div
            className="relative h-[3px] w-8 bg-washi/12 sm:w-16 md:w-40"
            role="progressbar"
            aria-label="پیشرفت مسیر"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            aria-valuetext={`${faDigits(Math.round(progress * 100))} درصد`}
          ><motion.div className="absolute inset-y-0 right-0 bg-gradient-to-l from-gold via-shu to-shu-bright" animate={{ width: `${progress * 100}%` }} transition={{ type: "spring", stiffness: 130, damping: 26 }} /></div>
          <span className="tnum smallcaps hidden text-washi-faint sm:inline">٪{faDigits(Math.round(progress * 100))}</span>
        </div>
      </header>

      <main className="app-viewport relative z-10 h-dvh overflow-x-hidden overflow-y-auto overscroll-y-contain pt-12 md:pr-16 md:pt-[52px]">{children}</main>
    </div>
  );
}

export function StageCut({ children }: { children: ReactNode }) {
  const { state } = useJourney();
  return <AnimatePresence mode="wait"><motion.div key={state.stage} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>{children}</motion.div></AnimatePresence>;
}

export function SlashRule({ className = "" }: { className?: string }) {
  return <div className={`flex items-center gap-3 ${className}`}><span className="h-px flex-1 bg-gradient-to-r from-transparent via-washi/30 to-transparent" /><span className="h-[3px] w-10 skew-x-[32deg] bg-shu" /><span className="h-px flex-1 bg-gradient-to-r from-transparent via-washi/30 to-transparent" /></div>;
}

export { sfx };
