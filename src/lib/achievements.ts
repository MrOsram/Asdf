import type { TrialKey, TrialResult } from "./types";

export interface Achievement {
  symbol: string;
  label: string;
}

/**
 * Achievement indicators — earned only from measured results, never granted.
 * Each seal names the specific condition that unlocked it.
 */
export function achievementsFor(
  results: Partial<Record<TrialKey, TrialResult>>
): Achievement[] {
  const out: Achievement[] = [];
  const r = results.reaction?.metrics;
  const m = results.math?.metrics;
  const mem = results.memory?.metrics;
  const f = results.focus?.metrics;
  const a = results.attention?.metrics;

  if (r && r.completed === 1 && r.bombs === 0) {
    out.push({ symbol: "۱", label: "ده هدف رو زدی و به هیچ سایه‌ای نخوردی" });
  }
  if (m && m.correct === 6) {
    out.push({ symbol: "۲", label: "هر شش محاسبه رو درست جواب دادی" });
  }
  if (mem && mem.levelsPassed === 3) {
    out.push({ symbol: "۳", label: "از هر سه تالار معبد گذشتی" });
  }
  if (f && f.correct === 5) {
    out.push({ symbol: "۴", label: "هر پنج مرحله رو توی زمان مشخص تموم کردی" });
  }
  if (a && a.wrongTaps === 0 && a.hits >= 12) {
    out.push({ symbol: "۵", label: "هیچ هدف اشتباهی رو نزدی" });
  }
  if (r && r.avgReactionMs > 0 && r.avgReactionMs <= 450) {
    out.push({ symbol: "۶", label: "میانگین واکنشت کمتر از ۴۵۰ میلی‌ثانیه بود" });
  }
  return out.slice(0, 4);
}
