"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";
import { faDigits } from "@/lib/format";
import { useJourney } from "../JourneyContext";
import { setMuted, isMuted, unlockAudio } from "@/lib/sfx";

export function Chrome({ children }: { children: ReactNode }) {
  const { state, stageIndex, progress, back, reset } = useJourney();
  const [muted, setMutedState] = useState(false);

  useEffect(() => setMutedState(isMuted()), []);

  const toggleMute = () => {
    unlockAudio();
    const nextMuted = !muted;
    setMuted(nextMuted);
    setMutedState(nextMuted);
  };

  const restart = () => {
    if (window.confirm("می‌خوای مسیر رو پاک کنی و از اول شروع کنی؟")) reset();
  };

  return (
    <div className="relative h-dvh overflow-hidden bg-ink text-washi">
      <a href="#main-content" className="sr-only z-50 rounded-md bg-ink px-4 py-3 text-washi focus:not-sr-only focus:fixed focus:right-4 focus:top-4">
        رفتن به محتوای اصلی
      </a>
      <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between border-b border-white/[0.08] bg-ink/92 px-3 backdrop-blur-xl sm:px-5">
        <button
          onClick={back}
          disabled={stageIndex <= 0}
          aria-label="رفتن به گام قبلی"
          title="گام قبلی"
          className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-white/10 text-washi-dim transition hover:border-gold/45 hover:text-washi disabled:cursor-not-allowed disabled:opacity-35"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>

        <div className="flex shrink-0 items-center gap-1">
          <button
            onClick={toggleMute}
            aria-label={muted ? "روشن کردن صدا" : "بی‌صدا کردن"}
            title={muted ? "روشن کردن صدا" : "بی‌صدا کردن"}
            className="grid h-12 w-12 place-items-center rounded-full text-washi-dim transition hover:bg-white/[0.06] hover:text-gold-bright"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 9v6h4l5 4V5L8 9H4z" />
              {muted ? <path d="m17 9 4 6m0-6-4 6" /> : <path d="M17 8.5a5 5 0 0 1 0 7" />}
            </svg>
          </button>
          <button
            onClick={restart}
            aria-label="شروع دوباره"
            title="شروع دوباره"
            className="grid h-12 w-12 place-items-center rounded-full text-washi-dim transition hover:bg-white/[0.06] hover:text-shu-bright"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 1 0 3-6.7" />
              <path d="M3 4v5h5" />
            </svg>
          </button>
        </div>

        <div
          className="absolute inset-x-0 bottom-0 h-[2px] bg-washi/[0.06]"
          role="progressbar"
          aria-label="پیشرفت مسیر"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          aria-valuetext={`${faDigits(Math.round(progress * 100))} درصد`}
        >
          <motion.div
            className="absolute inset-y-0 right-0 bg-gradient-to-l from-gold to-shu-bright"
            animate={{ width: `${progress * 100}%` }}
            transition={{ type: "spring", stiffness: 130, damping: 26 }}
          />
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="app-viewport relative z-10 h-dvh overflow-x-hidden overflow-y-auto overscroll-y-contain pt-14">
        {children}
      </main>
    </div>
  );
}

export function StageCut({ children }: { children: ReactNode }) {
  const { state } = useJourney();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={state.stage}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
