"use client";

import { motion, useInView } from "framer-motion";
import { faDigits } from "@/lib/format";
import { useEffect, useRef, useState, type ReactNode } from "react";

/* ------------------------------------------------------------- headings -- */

export function StageHeading({
  kanji,
  kicker,
  title,
  lead,
}: {
  kanji: string;
  kicker: string;
  title: ReactNode;
  lead?: ReactNode;
}) {
  return (
    <div className="max-w-3xl">
      <div className="flex items-baseline gap-4">
        <span className="font-display text-3xl text-shu md:text-4xl">{kanji}</span>
        <span className="smallcaps text-gold">{kicker}</span>
      </div>
      <motion.h1
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.06 }}
        className="font-display mt-3 text-[clamp(2rem,5.4vw,3.9rem)] leading-[1.04] font-extrabold tracking-[-0.01em] text-washi"
      >
        {title}
      </motion.h1>
      {lead && (
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.16 }}
          className="mt-4 max-w-xl text-[15px] leading-relaxed text-washi-dim md:text-base"
        >
          {lead}
        </motion.p>
      )}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="mt-6 h-px origin-left bg-gradient-to-r from-shu via-gold/60 to-transparent"
      />
    </div>
  );
}

/* ------------------------------------------------------------ count-up --- */

export function useCountUp(target: number, duration = 1100, active = true) {
  const [v, setV] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  useEffect(() => {
    if (!active || !inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setV(target);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setV(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, active, inView]);

  return { value: v, ref };
}

export function CountNumber({
  value,
  suffix = "",
  className = "",
  duration = 1200,
}: {
  value: number;
  suffix?: string;
  className?: string;
  duration?: number;
}) {
  const { value: v, ref } = useCountUp(value, duration);
  return (
    <span ref={ref} className={`tnum ${className}`}>
      {faDigits(v)}
      {suffix}
    </span>
  );
}

/* ---------------------------------------------------------------- stats -- */

export function StatBlock({
  label,
  value,
  unit,
  hint,
  tone = "washi",
  delay = 0,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  hint?: string;
  tone?: "washi" | "gold" | "shu" | "moss";
  delay?: number;
}) {
  const color =
    tone === "gold"
      ? "text-gold-bright"
      : tone === "shu"
        ? "text-shu-bright"
        : tone === "moss"
          ? "text-moss"
          : "text-washi";
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      className="border-r border-washi/15 pr-4"
    >
      <div className="smallcaps text-washi-faint">{label}</div>
      <div className={`font-display tnum mt-1 text-3xl font-bold md:text-4xl ${color}`}>
        {value}
        {unit && (
          <span className="ml-1 font-ui text-sm font-medium text-washi-dim">
            {unit}
          </span>
        )}
      </div>
      {hint && <div className="mt-1 text-xs text-washi-faint">{hint}</div>}
    </motion.div>
  );
}

/* -------------------------------------------------------- drain bar ------ */

/**
 * A countdown bar driven straight from rAF on the DOM node — no React state
 * per frame, so the timer never blocks gameplay rendering.
 * `cycle` restarts the drain when the item changes.
 */
export function useDrain(ms: number, active: boolean, cycle: unknown) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.style.transform = "scaleX(1)";
    if (reduced) return;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.max(0, 1 - (t - t0) / ms);
      el.style.transform = `scaleX(${p})`;
      if (p > 0) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ms, active, cycle]);

  return ref;
}

/* -------------------------------------------------------------- meters --- */

export function Meter({
  value,
  label,
  tone = "shu",
  delay = 0,
}: {
  value: number;
  label?: string;
  tone?: "shu" | "gold" | "moss";
  delay?: number;
}) {
  const bg =
    tone === "gold"
      ? "from-gold/70 to-gold-bright"
      : tone === "moss"
        ? "from-moss/70 to-moss"
        : "from-shu-deep to-shu-bright";
  return (
    <div>
      {label && (
        <div className="mb-1.5 flex items-baseline justify-between">
          <span className="smallcaps text-washi-dim">{label}</span>
          <span className="tnum text-xs text-washi-faint">{faDigits(Math.round(value))}٪</span>
        </div>
      )}
      <div className="relative h-[7px] w-full overflow-hidden bg-washi/10">
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: Math.max(0, Math.min(1, value / 100)) }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay, ease: [0.16, 1, 0.3, 1] }}
          className={`absolute inset-y-0 right-0 w-full origin-right bg-gradient-to-l ${bg}`}
        />
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- panel --- */

export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`panel cut-tr relative ${className}`}>{children}</div>
  );
}

/** Small label + value row used in every trial summary. */
export function KV({
  k,
  v,
  tone,
}: {
  k: string;
  v: ReactNode;
  tone?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-washi/10 py-2 last:border-0">
      <span className="smallcaps text-washi-faint">{k}</span>
      <span className={`tnum font-display text-lg font-bold ${tone ?? "text-washi"}`}>
        {v}
      </span>
    </div>
  );
}

export const ease = [0.16, 1, 0.3, 1] as const;
