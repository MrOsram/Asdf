"use client";

import { assetUrl } from "@/lib/site";

import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useJourney } from "../JourneyContext";
import { PlayerCard } from "../PlayerCard";
import { RadarChart } from "../ui/RadarChart";
import { CountNumber, ease } from "../ui/atoms";
import { SCORING_METHOD, computeProfile } from "@/lib/scoring";
import { achievementsFor } from "@/lib/achievements";
import { sfx } from "@/lib/sfx";
import type { TrialKey } from "@/lib/types";

const TRIAL_TITLES: Record<TrialKey, { jp: string; en: string }> = {
  reaction: { jp: "果", en: "Fruit & Shadow" },
  math: { jp: "算", en: "Mind of the Strategist" },
  memory: { jp: "記", en: "The Memory Temple" },
  focus: { jp: "心", en: "Discipline of the Mind" },
  attention: { jp: "視", en: "The Unseen Blade" },
};

const AVATAR: Record<string, string> = {
  male: assetUrl("portrait-male.jpg"),
  female: assetUrl("portrait-female.jpg"),
  neutral: assetUrl("portrait-neutral.jpg"),
};

export function RevealScene() {
  const { state, next } = useJourney();
  const [opened, setOpened] = useState(false);
  const profile = useMemo(() => computeProfile(state.results), [state.results]);
  const avatar =
    state.gender === "male" ? "male" : state.gender === "female" ? "female" : "neutral";

  useEffect(() => {
    const id = window.setTimeout(() => {
      setOpened(true);
      sfx.flourish();
    }, 1500);
    return () => window.clearTimeout(id);
  }, []);

  const present = profile.axes.filter((a) => a.value !== null).length;

  return (
    <section className="relative overflow-hidden">
      {/* ------------------------------------------- the blade opens the sky */}
      <motion.div
        initial={{ clipPath: "inset(50% 0% 50% 0%)" }}
        animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
        transition={{ duration: 1.5, delay: 0.45, ease }}
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${assetUrl("journey-hero.jpg")})` }}
      />
      <motion.div
        initial={{ scaleY: 0, opacity: 0 }}
        animate={{ scaleY: 1, opacity: [0, 1, 1, 0] }}
        transition={{ duration: 1.6, times: [0, 0.25, 0.7, 1], ease }}
        className="absolute left-1/2 top-0 z-20 h-full w-[3px] -translate-x-1/2 bg-shu-bright"
        style={{ boxShadow: "0 0 40px 8px rgba(240,101,74,0.75)" }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/85 via-ink/55 to-ink" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,transparent_20%,rgba(8,9,11,0.7)_85%)]" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 py-14 md:px-10 md:py-20">
        {/* ------------------------------------------------------- headline */}
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: opened ? 1 : 0, y: opened ? 0 : 26 }}
          transition={{ duration: 0.8, ease }}
          className="max-w-3xl"
        >
          <div className="flex items-baseline gap-4">
            <span className="font-display text-3xl text-shu md:text-4xl">開</span>
            <span className="smallcaps text-gold">The Reveal · 你的測定</span>
          </div>
          <h1 className="font-display mt-3 text-[clamp(2.2rem,6vw,4.4rem)] leading-[1.02] font-extrabold text-washi">
            This is your measure.
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-washi-dim md:text-base">
            {present === 6
              ? "All six axes were measured from your own runs — nothing here was estimated."
              : `${present} of 6 axes were measured. Unplayed trials are shown as “—” rather than guessed.`}
          </p>
          <div className="mt-6 h-px w-full max-w-xl bg-gradient-to-r from-shu via-gold/60 to-transparent" />
        </motion.div>

        {/* --------------------------------------------------- radar + card */}
        <div className="mt-10 grid items-center gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div className="panel cut-tr p-4 md:p-7">
            <div className="mb-2 flex items-end justify-between">
              <div>
                <div className="smallcaps text-gold">Six-axis profile · 六芒</div>
                <div className="font-display mt-1 text-lg font-bold text-washi">
                  Reaction · Calculation · Memory · Focus · Accuracy · Speed
                </div>
              </div>
              <div className="text-right">
                <div className="smallcaps text-washi-faint">Overall</div>
                <div className="font-display tnum text-5xl font-extrabold text-shu-bright">
                  <CountNumber value={profile.overall ?? 0} duration={1500} />
                </div>
              </div>
            </div>
            <RadarChart axes={profile.axes} />

            <div className="mt-2 flex flex-wrap gap-3">
              <span
                className="border px-3 py-1.5 font-display text-sm font-bold"
                style={{ borderColor: profile.rank.hex, color: profile.rank.hex }}
              >
                Rank {profile.rank.grade} — {profile.rank.name}
              </span>
              <span className="smallcaps self-center text-washi-faint">
                {profile.rank.note}
              </span>
            </div>
          </div>

          <div className="mx-auto">
            <PlayerCard
              name="Name reserved"
              portrait={AVATAR[avatar]}
              rank={profile.rank}
              overall={profile.overall}
              axes={profile.axes}
              achievements={achievementsFor(state.results)}
            />
            <p className="mt-4 max-w-[340px] text-center text-xs leading-relaxed text-washi-faint">
              Sign the register to seal your name onto this card.
            </p>
          </div>
        </div>

        {/* ------------------------------------------------ trial breakdown */}
        <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {(Object.keys(TRIAL_TITLES) as TrialKey[]).map((k, i) => {
            const r = state.results[k];
            const t = TRIAL_TITLES[k];
            return (
              <motion.div
                key={k}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: opened ? 1 : 0, y: opened ? 0 : 20 }}
                transition={{ duration: 0.55, delay: 0.15 + i * 0.08, ease }}
                className="panel cut-bl p-5"
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-2xl text-shu">{t.jp}</span>
                  <span className="smallcaps text-washi-faint">Trial {i + 1}</span>
                </div>
                <div className="font-display mt-1 text-lg font-bold text-washi">
                  {t.en}
                </div>
                <div className="mt-3 flex items-end gap-3">
                  <div>
                    <div className="smallcaps text-washi-faint">Score</div>
                    <div className="font-display tnum text-2xl font-extrabold text-gold-bright">
                      {r?.score ?? "—"}
                    </div>
                  </div>
                  <div>
                    <div className="smallcaps text-washi-faint">Acc</div>
                    <div className="font-display tnum text-2xl font-extrabold text-washi">
                      {r ? `${r.accuracy}%` : "—"}
                    </div>
                  </div>
                  <div>
                    <div className="smallcaps text-washi-faint">Spd</div>
                    <div className="font-display tnum text-2xl font-extrabold text-washi-dim">
                      {r?.speed ?? "—"}
                    </div>
                  </div>
                </div>
                <div className="mt-3 h-1.5 w-full bg-washi/12">
                  <motion.div
                    className="h-full bg-gradient-to-r from-gold to-shu"
                    initial={{ width: 0 }}
                    animate={{ width: `${r?.score ?? 0}%` }}
                    transition={{ duration: 1, delay: 0.4 + i * 0.1, ease }}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ------------------------------------------------------- method -- */}
        <details className="panel cut-tr mt-8 p-5">
          <summary className="smallcaps cursor-pointer text-gold">
            How these numbers were calculated
          </summary>
          <dl className="mt-4 grid gap-3 md:grid-cols-2">
            {SCORING_METHOD.map((m) => (
              <div key={m.term} className="border-l border-shu/50 pl-3">
                <dt className="font-display text-sm font-bold text-washi">{m.term}</dt>
                <dd className="mt-1 text-xs leading-relaxed text-washi-dim">{m.how}</dd>
              </div>
            ))}
          </dl>
        </details>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-5">
          <p className="max-w-md text-sm leading-relaxed text-washi-dim">
            One step remains: your name and number, so this profile can be waiting
            for you when you return.
          </p>
          <button onClick={next} className="btn-primary">
            Seal the Profile <span aria-hidden>→</span>
          </button>
        </div>
      </div>
    </section>
  );
}
