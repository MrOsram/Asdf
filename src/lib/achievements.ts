import type { TrialKey, TrialResult } from "./types";

export interface Achievement {
  jp: string;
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
    out.push({ jp: "影", label: "Ten slices without touching a shadow" });
  }
  if (m && m.correct === 6) {
    out.push({ jp: "算", label: "Six of six calculations correct" });
  }
  if (mem && mem.levelsPassed === 3) {
    out.push({ jp: "殿", label: "All three temple halls cleared" });
  }
  if (f && f.correct === 5) {
    out.push({ jp: "心", label: "Five of five under time pressure" });
  }
  if (a && a.wrongTaps === 0 && a.hits >= 12) {
    out.push({ jp: "視", label: "Clean sight — no wrong strike" });
  }
  if (r && r.avgReactionMs > 0 && r.avgReactionMs <= 450) {
    out.push({ jp: "疾", label: "Average reaction under 450 ms" });
  }
  return out.slice(0, 4);
}
