"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { PlayerCard } from "@/experience/PlayerCard";
import { achievementsFor } from "@/lib/achievements";
import { computeProfile, AXIS_LABELS, type AxisKey } from "@/lib/scoring";
import { EMPTY_JOURNEY, TRIAL_ORDER, type JourneyState, type TrialKey } from "@/lib/types";
import { assetUrl } from "@/lib/site";

const STORAGE_KEY = "lalamoz.journey.v1";
const TRIAL_LABELS: Record<TrialKey, string> = {
  reaction: "Fruit & Shadow",
  math: "Mind of the Strategist",
  memory: "The Memory Temple",
  focus: "Discipline of the Mind",
  attention: "The Unseen Blade",
};

export default function HomePage() {
  const [journey, setJourney] = useState<JourneyState>(EMPTY_JOURNEY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      if (stored) {
        const value = JSON.parse(stored) as Partial<JourneyState>;
        if (value.v === 1) setJourney({ ...EMPTY_JOURNEY, ...value });
      }
    } catch {
      // Storage may be disabled; the page remains useful with an empty profile.
    }
    setReady(true);
  }, []);

  const profile = useMemo(() => computeProfile(journey.results), [journey.results]);
  const avatar = journey.gender === "male" ? "male" : journey.gender === "female" ? "female" : "neutral";
  const results = journey.results;

  if (!ready) return <main className="min-h-screen bg-ink" aria-busy="true" />;

  return (
    <main className="min-h-screen bg-ink text-washi">
      <div aria-hidden className="pointer-events-none fixed inset-0 z-50 grain" />
      <div aria-hidden className="pointer-events-none fixed inset-0 z-40 vignette" />
      <header className="relative border-b border-washi/15 bg-ink-2/80 px-5 py-5 md:px-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link href="/" className="font-display text-xl font-bold tracking-[.2em] text-gold">LALAMOZ <span className="text-xs">拉</span></Link>
          <span className="smallcaps hidden text-washi-faint sm:block">Your trial register · browser-only profile</span>
          <Link href="/" className="smallcaps text-gold transition hover:text-gold-bright">← Trials</Link>
        </div>
      </header>
      <section className="relative mx-auto max-w-6xl px-5 py-12 md:px-10 md:py-20">
        <div className="absolute inset-0 -z-0 opacity-30" style={{ backgroundImage: `url(${assetUrl("reveal-summit.svg")})`, backgroundSize: "cover", backgroundPosition: "center" }} />
        <div className="relative grid gap-12 lg:grid-cols-[1fr_340px] lg:items-start">
          <div>
            <div className="smallcaps text-gold">LaLaMoz · 結果</div>
            <h1 className="font-display mt-3 max-w-3xl text-4xl font-extrabold leading-tight md:text-6xl">{journey.displayName ? `Welcome, ${journey.displayName}.` : "Your register awaits."}</h1>
            <p className="mt-5 max-w-2xl text-washi-dim">Your character profile and trial scores are saved only in this browser session. No account or server database is connected on this GitHub Pages edition.</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/" className="btn-primary">{journey.stage === "sealed" ? "Run the trials again" : "Continue the journey"} <span aria-hidden>→</span></Link>
            </div>
            <div className="mt-12 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
              {[{ label: "Overall", value: profile.overall ?? "—" }, { label: "Rank", value: profile.rank.grade }, { label: "Height", value: `${journey.heightCm} cm` }, { label: "Weight", value: `${journey.weightKg} kg` }].map((item) => (
                <div key={item.label} className="border border-washi/15 bg-ink/80 p-4">
                  <div className="smallcaps text-[10px] text-washi-faint">{item.label}</div>
                  <div className="font-display mt-2 text-2xl font-bold text-gold">{item.value}</div>
                </div>
              ))}
            </div>
            <h2 className="font-display mt-12 text-2xl font-bold">The five trials</h2>
            <div className="mt-4 divide-y divide-washi/10 border-y border-washi/15">
              {TRIAL_ORDER.map((key, index) => {
                const result = results[key];
                return <div key={key} className="flex items-center justify-between gap-3 py-4">
                  <div className="flex items-center gap-3"><span className="font-display text-gold/70">0{index + 1}</span><span>{TRIAL_LABELS[key]}</span></div>
                  <span className="tnum text-sm text-washi-dim">{result ? `${result.score} / 100` : "Not yet completed"}</span>
                </div>;
              })}
            </div>
            <h2 className="font-display mt-12 text-2xl font-bold">Attributes</h2>
            <div className="mt-4 space-y-4">
              {profile.axes.map((axis) => {
                const key = axis.key as AxisKey;
                return <div key={axis.key}>
                  <div className="mb-1 flex justify-between text-sm"><span>{AXIS_LABELS[key]?.label ?? key}</span><span className="tnum text-gold">{axis.value ?? "—"}</span></div>
                  <div className="h-1.5 bg-washi/10"><div className="h-full bg-gold" style={{ width: `${Math.max(0, Math.min(axis.value ?? 0, 100))}%` }} /></div>
                </div>;
              })}
            </div>
          </div>
          <div className="mx-auto w-full max-w-[340px]">
            <PlayerCard name={journey.displayName || "Unnamed"} portrait={assetUrl(`char-${avatar}.svg`)} rank={profile.rank} overall={profile.overall} axes={profile.axes} achievements={achievementsFor(results)} subtitle="Trial Register" />
            <p className="mt-4 text-center text-xs text-washi-faint">{Object.keys(results).length} trials completed · phone numbers are not uploaded.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
