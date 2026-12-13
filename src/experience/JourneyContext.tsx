"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  EMPTY_JOURNEY,
  STAGE_FLOW,
  type Gender,
  type JourneyState,
  type Stage,
  type TrialKey,
  type TrialResult,
} from "@/lib/types";
import { sfx, unlockAudio } from "@/lib/sfx";

const KEY = "lalamoz.journey.v1";

interface JourneyApi {
  state: JourneyState;
  stageIndex: number;
  progress: number;
  go: (stage: Stage) => void;
  next: () => void;
  back: () => void;
  patch: (p: Partial<JourneyState>) => void;
  setGender: (g: Gender) => void;
  recordTrial: (r: TrialResult) => void;
  reset: () => void;
}

const Ctx = createContext<JourneyApi | null>(null);

function load(): JourneyState {
  if (typeof window === "undefined") return EMPTY_JOURNEY;
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return { ...EMPTY_JOURNEY, startedAt: Date.now() };
    const parsed = JSON.parse(raw) as Omit<JourneyState, "stage"> & { stage: string };
    const stage: Stage | undefined =
      parsed.stage === "intro" ? "identity" : (parsed.stage as Stage);
    if (parsed.v !== 1 || !stage || !STAGE_FLOW.includes(stage)) {
      return { ...EMPTY_JOURNEY, startedAt: Date.now() };
    }
    return { ...EMPTY_JOURNEY, ...parsed, stage };
  } catch {
    return { ...EMPTY_JOURNEY, startedAt: Date.now() };
  }
}

export function JourneyProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<JourneyState>(EMPTY_JOURNEY);
  const [hydrated, setHydrated] = useState(false);
  const firstRun = useRef(true);

  useEffect(() => {
    setState(load());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.sessionStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage may be unavailable — the journey still works in-memory */
    }
  }, [state, hydrated]);

  const patch = useCallback((p: Partial<JourneyState>) => {
    setState((s) => ({ ...s, ...p }));
  }, []);

  const go = useCallback(
    (stage: Stage) => {
      unlockAudio();
      setState((s) => {
        if (s.stage !== stage) sfx.tick();
        return { ...s, stage };
      });
      window.scrollTo({ top: 0, behavior: "auto" });
    },
    []
  );

  const next = useCallback(() => {
    setState((s) => {
      const i = STAGE_FLOW.indexOf(s.stage);
      const n = STAGE_FLOW[Math.min(i + 1, STAGE_FLOW.length - 1)];
      if (n !== s.stage) sfx.confirm();
      return { ...s, stage: n };
    });
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const back = useCallback(() => {
    setState((s) => {
      const i = STAGE_FLOW.indexOf(s.stage);
      const n = STAGE_FLOW[Math.max(i - 1, 0)];
      return { ...s, stage: n };
    });
  }, []);

  const setGender = useCallback(
    (gender: Gender) => setState((s) => ({ ...s, gender })),
    []
  );

  const recordTrial = useCallback((r: TrialResult) => {
    setState((s) => ({
      ...s,
      results: { ...s.results, [r.key]: r },
    }));
  }, []);

  const reset = useCallback(() => {
    try {
      window.sessionStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
    setState({ ...EMPTY_JOURNEY, startedAt: Date.now() });
  }, []);

  const stageIndex = STAGE_FLOW.indexOf(state.stage);
  const progress = useMemo(
    () => (stageIndex <= 0 ? 0 : stageIndex / (STAGE_FLOW.length - 1)),
    [stageIndex]
  );

  const api: JourneyApi = {
    state,
    stageIndex,
    progress,
    go,
    next,
    back,
    patch,
    setGender,
    recordTrial,
    reset,
  };

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useJourney(): JourneyApi {
  const v = useContext(Ctx);
  if (!v) throw new Error("useJourney must be used inside JourneyProvider");
  return v;
}

export type { JourneyState, Stage, TrialKey, TrialResult };
