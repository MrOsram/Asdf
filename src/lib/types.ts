/* =========================================================================
   Shared contract between the experience (client) and the API (server).
   Every trial reports the same envelope so scoring, persistence and the
   character card never need to know how a game is played internally.
   ========================================================================= */

export type TrialKey = "reaction" | "math" | "memory" | "focus" | "attention";

export const TRIAL_ORDER: TrialKey[] = [
  "reaction",
  "math",
  "memory",
  "focus",
  "attention",
];

export type Gender = "male" | "female" | "undisclosed";
export type AvatarKey = "male" | "female" | "neutral";

export type Stage =
  | "intro"
  | "identity"
  | "height"
  | "weight"
  | "reaction"
  | "math"
  | "memory"
  | "focus"
  | "attention"
  | "reveal"
  | "register"
  | "sealed";

export const STAGE_FLOW: Stage[] = [
  "intro",
  "identity",
  "height",
  "weight",
  "reaction",
  "math",
  "memory",
  "focus",
  "attention",
  "reveal",
  "register",
  "sealed",
];

/** Raw measurements produced by a trial. All numeric, all JSON-safe. */
export interface TrialMetrics {
  [k: string]: number;
}

export interface TrialResult {
  key: TrialKey;
  score: number;
  accuracy: number;
  speed: number;
  metrics: TrialMetrics;
  completedAt: number;
}

export interface JourneyState {
  v: 1;
  stage: Stage;
  gender: Gender | null;
  heightCm: number;
  weightKg: number;
  results: Partial<Record<TrialKey, TrialResult>>;
  displayName: string;
  phone: string;
  playerId: string | null;
  startedAt: number;
}

export const EMPTY_JOURNEY: JourneyState = {
  v: 1,
  stage: "intro",
  gender: null,
  heightCm: 172,
  weightKg: 68,
  results: {},
  displayName: "",
  phone: "",
  playerId: null,
  startedAt: 0,
};

export interface RegisterPayload {
  displayName: string;
  phone: string;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  avatarKey: AvatarKey;
  results: TrialResult[];
}

export interface RegisterResponse {
  ok: true;
  playerId: string;
  phoneVerified: false;
  overall: number;
  rank: string;
}
