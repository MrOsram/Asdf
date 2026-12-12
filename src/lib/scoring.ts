/* =========================================================================
   SCORING ENGINE — normalisation contract for the six-axis radar.

   METHOD (documented here and surfaced verbatim inside the reveal screen):

   1. Every trial produces two independent 0–100 components:
        · accuracy  A  — correct outcomes / possible outcomes
        · speed     S  — latency against the trial's own time budget
      Trial score T = round(0.55·A + 0.45·S).

   2. The six radar axes:
        Reaction Time      = T(reaction)
        Mathematical Intel. = T(math)
        Short-Term Memory  = T(memory)
        Focus              = T(focus)
        Accuracy           = mean(A of every completed trial)
        Processing Speed   = mean(S of trials that measure response latency
                                 (reaction, math, focus))

   3. Overall = mean of the six axes. A trial the user never played yields
      `null` for its axis and is EXCLUDED from every mean — we never invent
      a result for something that was not measured.

   4. Speed normalisations are linear maps of real milliseconds into 0–100,
      clamped. Constants below are the declared time budgets of each game.

   Nothing here fabricates data: every input comes from a real measurement.
   ========================================================================= */

import type { TrialKey, TrialMetrics, TrialResult } from "./types";

export const clamp100 = (n: number): number =>
  Math.max(0, Math.min(100, Math.round(Number.isFinite(n) ? n : 0)));

/* ---------------------------------------------------------- speed maps --- */

/** 300 ms → 100, 1400 ms → 0 (visual reaction, measured from first sight). */
export const reactionSpeed = (avgMs: number) =>
  clamp100(((1400 - avgMs) / 1100) * 100);

/** Mean remaining fraction of each question's own time budget, in %. */
export const budgetSpeed = (usedMs: number, budgetMs: number) =>
  clamp100((1 - usedMs / budgetMs) * 100);

/** 400 ms → 100, 2000 ms or slower → 0 (mean time from sight to strike). */
export const attentionSpeed = (avgMs: number) =>
  clamp100(((2000 - avgMs) / 1600) * 100);

/* ------------------------------------------------------- per-trial score -- */

export interface TrialScoreParts {
  accuracy: number;
  speed: number;
  score: number;
}

/** Accepts a full result or the raw `{ key, metrics }` envelope. */
export function scoreTrial(result: {
  key: TrialKey;
  metrics: TrialMetrics;
}): TrialScoreParts {
  const m = result.metrics;
  let accuracy = 0;
  let speed = 0;

  switch (result.key) {
    case "reaction": {
      accuracy = clamp100(m.accuracyPct ?? 0);
      speed = reactionSpeed(m.avgReactionMs ?? 1400);
      break;
    }
    case "math": {
      accuracy = clamp100(m.accuracyPct ?? 0);
      speed = clamp100(
        m.answered === 0 ? 0 : ((m.speedSumPct ?? 0) / m.answered)
      );
      break;
    }
    case "memory": {
      accuracy = clamp100(m.accuracyPct ?? 0);
      speed = clamp100(m.reproduceSpeedPct ?? 0);
      break;
    }
    case "focus": {
      accuracy = clamp100(m.accuracyPct ?? 0);
      speed = clamp100(m.answered === 0 ? 0 : (m.speedSumPct ?? 0) / m.answered);
      break;
    }
    case "attention": {
      accuracy = clamp100(m.accuracyPct ?? 0);
      speed = attentionSpeed(m.avgTapMs ?? 2000);
      break;
    }
  }

  return {
    accuracy,
    speed,
    score: clamp100(0.55 * accuracy + 0.45 * speed),
  };
}

/* --------------------------------------------------------------- radar --- */

export type AxisKey =
  | "reaction"
  | "math"
  | "memory"
  | "focus"
  | "accuracy"
  | "speed";

export interface RadarAxis {
  key: AxisKey;
  label: string;
  sub: string;
  value: number | null;
}

export interface Profile {
  axes: RadarAxis[];
  byTrial: Record<TrialKey, TrialScoreParts | null>;
  overall: number | null;
  rank: RankBadge;
  assessedCount: number;
}

export const AXIS_LABELS: Record<AxisKey, { label: string; sub: string }> = {
  reaction: { label: "Reaction", sub: "手" },
  math: { label: "Calculation", sub: "算" },
  memory: { label: "Memory", sub: "記" },
  focus: { label: "Focus", sub: "心" },
  accuracy: { label: "Accuracy", sub: "的" },
  speed: { label: "Speed", sub: "速" },
};

const mean = (xs: number[]) =>
  xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;

export function computeProfile(
  results: Partial<Record<TrialKey, TrialResult>>
): Profile {
  const byTrial = {} as Record<TrialKey, TrialScoreParts | null>;
  (
    ["reaction", "math", "memory", "focus", "attention"] as TrialKey[]
  ).forEach((k) => {
    byTrial[k] = results[k] ? scoreTrial(results[k]!) : null;
  });

  const accuracyVals = (Object.keys(byTrial) as TrialKey[])
    .map((k) => byTrial[k]?.accuracy)
    .filter((v): v is number => typeof v === "number");

  const speedKeys: TrialKey[] = ["reaction", "math", "focus", "attention"];
  const speedVals = speedKeys
    .map((k) => byTrial[k]?.speed)
    .filter((v): v is number => typeof v === "number");

  const axisValue = (k: TrialKey) => byTrial[k]?.score ?? null;

  const axes: RadarAxis[] = (
    ["reaction", "math", "memory", "focus", "accuracy", "speed"] as AxisKey[]
  ).map((k) => {
    let value: number | null = null;
    if (k === "accuracy") value = mean(accuracyVals);
    else if (k === "speed") value = mean(speedVals);
    else value = axisValue(k as TrialKey);
    return {
      key: k,
      label: AXIS_LABELS[k].label,
      sub: AXIS_LABELS[k].sub,
      value: value === null ? null : clamp100(value),
    };
  });

  const present = axes.map((a) => a.value).filter((v): v is number => v !== null);
  const overall = present.length ? clamp100(mean(present)!) : null;

  return {
    axes,
    byTrial,
    overall,
    rank: rankFor(overall),
    assessedCount: present.length,
  };
}

/* ---------------------------------------------------------------- rank --- */

export interface RankBadge {
  grade: string;
  name: string;
  jp: string;
  hex: string;
  note: string;
}

const RANKS: { min: number; badge: RankBadge }[] = [
  {
    min: 88,
    badge: {
      grade: "S",
      name: "Heaven's Blade",
      jp: "天",
      hex: "#eccd87",
      note: "Top tier — measured in the highest band we record.",
    },
  },
  {
    min: 76,
    badge: {
      grade: "A",
      name: "Shadow Master",
      jp: "影",
      hex: "#f0654a",
      note: "Elite — outperformed the majority of challengers.",
    },
  },
  {
    min: 64,
    badge: {
      grade: "B",
      name: "Crimson Guard",
      jp: "衛",
      hex: "#c9a44c",
      note: "Strong — above-average across the four trials.",
    },
  },
  {
    min: 50,
    badge: {
      grade: "C",
      name: "Folded Steel",
      jp: "鋼",
      hex: "#9fb0c9",
      note: "Solid — reliable fundamentals, room to sharpen.",
    },
  },
  {
    min: 0,
    badge: {
      grade: "D",
      name: "First Lantern",
      jp: "灯",
      hex: "#a49b8a",
      note: "Initiate — the journey has only just begun.",
    },
  },
];

export function rankFor(overall: number | null): RankBadge {
  if (overall === null) return RANKS[RANKS.length - 1].badge;
  return RANKS.find((r) => overall >= r.min)!.badge;
}

/* --------------------------------------------------- disclosure copy ----- */

export const SCORING_METHOD: { term: string; how: string }[] = [
  {
    term: "Accuracy",
    how: "Correct outcomes ÷ possible outcomes, per trial, averaged across every trial you completed.",
  },
  {
    term: "Processing Speed",
    how: "How much of each item's time budget you kept, averaged over Reaction, Calculation, Focus and Attention — the four trials that time your responses.",
  },
  {
    term: "Trial 05 · Attention",
    how: "The bonus trial has no axis of its own: its accuracy and speed join the Accuracy and Processing Speed axes above.",
  },
  {
    term: "Reaction Time",
    how: "Milliseconds from a target first becoming visible to your slice — 300 ms scores 100, 1400 ms or slower scores 0.",
  },
  {
    term: "Trial score",
    how: "0.55 × accuracy + 0.45 × speed, rounded. Each of the first four axes is that trial's score.",
  },
  {
    term: "Overall",
    how: "Unweighted mean of the six axes. Unplayed trials are excluded rather than guessed.",
  },
];
