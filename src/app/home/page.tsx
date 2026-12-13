"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { PlayerCard } from "@/experience/PlayerCard";
import { achievementsFor } from "@/lib/achievements";
import { AXIS_LABELS, computeProfile, type AxisKey } from "@/lib/scoring";
import { assetUrl } from "@/lib/site";
import { faDigits } from "@/lib/format";
import { EMPTY_JOURNEY, TRIAL_ORDER, type JourneyState, type TrialKey } from "@/lib/types";

const STORAGE_KEY = "lalamoz.journey.v1";
const TRIALS: Record<TrialKey, { name: string; descriptor: string }> = {
  reaction: { name: "میوه و سایه", descriptor: "واکنش · سرعت عمل" },
  math: { name: "ذهن راهبردی", descriptor: "محاسبه · حل مسئله" },
  memory: { name: "معبد حافظه", descriptor: "یادآوری · حافظه" },
  focus: { name: "تمرکز ذهن", descriptor: "تمرکز · خویشتن‌داری" },
  attention: { name: "تیغهٔ نادیدنی", descriptor: "دقت · توجه" },
};

type View = "summary" | "trials";

export default function HomePage() {
  const [journey, setJourney] = useState<JourneyState>(EMPTY_JOURNEY);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<View>("summary");

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      if (stored) {
        const value = JSON.parse(stored) as Partial<JourneyState>;
        if (value.v === 1) setJourney({ ...EMPTY_JOURNEY, ...value });
      }
    } catch {
      // The profile remains usable even when browser storage is unavailable.
    }
    setReady(true);
  }, []);

  const profile = useMemo(() => computeProfile(journey.results), [journey.results]);
  const avatar = journey.gender === "male" ? "male" : journey.gender === "female" ? "female" : "neutral";
  const completed = Object.keys(journey.results).length;

  if (!ready) return <main className="h-dvh bg-ink" aria-busy="true" />;

  const axisList = profile.axes.map((axis) => {
    const key = axis.key as AxisKey;
    return {
      ...axis,
      label: AXIS_LABELS[key]?.label ?? key,
      score: axis.value,
      value: axis.value ?? 0,
    };
  });

  return (
    <main className="flex h-dvh flex-col overflow-hidden bg-ink text-washi">
      <header className="z-10 flex h-16 shrink-0 items-center justify-between border-b border-white/[0.08] px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-3" aria-label="لالاموز — برگشت به مسیر">
          <span className="grid h-9 w-9 rotate-45 place-items-center border border-gold/55 transition group-hover:border-gold"><span className="-rotate-45 font-display text-sm text-gold">ل</span></span>
          <span className="font-display text-sm font-bold text-washi">لالاموز</span>
        </Link>
        <span className="smallcaps hidden text-washi-faint sm:block">ذخیره فقط در همین نشست</span>
        <Link href="/" className="grid h-11 w-11 place-items-center rounded-full border border-white/10 text-washi-dim transition hover:border-gold/50 hover:text-washi" aria-label="بازگشت به مسیر آزمون‌ها" title="بازگشت به مسیر آزمون‌ها">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
        </Link>
      </header>

      <section
        id="profile-panel"
        aria-label={view === "summary" ? "نمای کلی پروفایل" : "کارنامهٔ آزمون‌ها"}
        tabIndex={0}
        className="app-viewport min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain"
      >
        {view === "summary" ? (
          <div className="relative mx-auto grid h-full min-h-full max-w-6xl items-center gap-6 px-4 py-4 sm:px-6 md:px-10 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_75%_35%,rgba(201,164,76,.08),transparent_55%)]" />
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <span className="h-px w-7 bg-shu-bright" />
                <span className="smallcaps text-gold">{faDigits(completed)} از ۵ آزمون انجام‌شده</span>
              </div>
              <h1 className="font-display mt-3 text-[clamp(2rem,5vw,4rem)] font-bold leading-tight text-washi">
                {journey.displayName ? <>خوش اومدی، <span className="text-gold-bright">{journey.displayName}</span></> : <>پروفایل <span className="text-gold-bright">تو</span></>}
              </h1>
              <p className="mt-3 hidden max-w-xl text-sm leading-relaxed text-washi-dim sm:block">
                امتیازها فقط نتیجهٔ همین آزمون‌ها هستن، نه ارزیابی قطعی توانایی‌هات.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link href="/" className="btn-primary w-full sm:w-auto">
                  {journey.stage === "sealed" ? "شروع دوباره" : completed ? "ادامهٔ مسیر" : "شروع مسیر"}
                  <span aria-hidden="true">←</span>
                </Link>
                <span className="smallcaps text-washi-faint">بدون حساب کاربری</span>
              </div>

              <div className="mt-5 grid grid-cols-3 divide-x divide-white/10 border-y border-white/10 py-3 lg:hidden">
                {[
                  { label: "امتیاز کلی", value: profile.overall === null ? "—" : faDigits(profile.overall) },
                  { label: "رتبه", value: profile.rank.grade },
                  { label: "آزمون", value: `${faDigits(completed)}/۵` },
                ].map((item) => (
                  <div key={item.label} className="px-3 first:pe-0 last:ps-0">
                    <div className="smallcaps text-[10px] text-washi-faint">{item.label}</div>
                    <div className="font-display mt-1 text-xl text-washi">{item.value}</div>
                  </div>
                ))}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-3 lg:hidden">
                {axisList.map((axis) => (
                  <div key={axis.key}>
                    <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
                      <span className="truncate text-washi-dim">{axis.label}</span>
                      <span className="tnum text-gold-bright">{axis.score === null ? "—" : faDigits(axis.score)}</span>
                    </div>
                    <div className="h-1 overflow-hidden bg-white/10"><div className="h-full bg-gold/75" style={{ width: `${Math.max(0, Math.min(axis.value, 100))}%` }} /></div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mx-auto hidden w-full max-w-[320px] lg:block">
              <PlayerCard
                name={journey.displayName || "اسم تو"}
                portrait={assetUrl(`portrait-${avatar}.jpg`)}
                rank={profile.rank}
                overall={profile.overall}
                axes={profile.axes}
                achievements={achievementsFor(journey.results)}
                subtitle="پروفایل شخصی"
              />
            </div>
          </div>
        ) : (
          <div className="mx-auto grid h-full min-h-full max-w-6xl gap-5 px-4 py-4 sm:px-6 md:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(280px,.72fr)]">
            <div className="min-w-0">
              <div className="mb-2">
                <div className="smallcaps text-gold">کارنامهٔ آزمون‌ها</div>
                <h1 className="font-display mt-1 text-2xl font-bold text-washi sm:text-3xl">نتیجه‌های مسیر</h1>
              </div>
              <div>
                {TRIAL_ORDER.map((key, index) => {
                  const result = journey.results[key];
                  const trial = TRIALS[key];
                  return (
                    <div key={key} className="grid min-h-12 grid-cols-[34px_minmax(0,1fr)_88px] items-center gap-3 border-b border-white/[0.08] px-2 py-2 sm:grid-cols-[40px_minmax(0,1fr)_100px]">
                      <span className="font-display text-base text-gold/70">{faDigits(index + 1).padStart(2, "۰")}</span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-washi/90">{trial.name}</div>
                        <div className="smallcaps hidden text-[10px] text-washi-faint sm:block">{trial.descriptor}</div>
                      </div>
                      <div className="text-left">
                        <span className={`tnum font-display text-lg ${result ? "text-gold-bright" : "text-washi/30"}`}>{result ? faDigits(result.score) : "—"}</span>
                        <span className="mr-1 text-[10px] text-washi-faint">/ ۱۰۰</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-washi-faint">
                امتیازها فقط نتیجهٔ همین اجراها هستن، نه ارزیابی قطعی توانایی‌هات.
              </p>
            </div>

            <aside className="hidden lg:block">
              <div className="smallcaps border-b border-white/10 pb-3 text-gold">مهارت‌ها</div>
              <div className="mt-4 space-y-4">
                {axisList.map((axis) => (
                  <div key={axis.key}>
                    <div className="mb-1 flex items-baseline justify-between text-sm">
                      <span className="text-washi/80">{axis.label}</span>
                      <span className="tnum text-gold-bright">{axis.score === null ? "—" : faDigits(axis.score)}</span>
                    </div>
                    <div className="h-1 overflow-hidden bg-white/10"><div className="h-full bg-gradient-to-l from-gold/70 to-gold-bright" style={{ width: `${Math.max(0, Math.min(axis.value, 100))}%` }} /></div>
                  </div>
                ))}
              </div>
              <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
                <div><div className="smallcaps text-[10px] text-washi-faint">امتیاز کلی</div><div className="font-display mt-1 text-2xl">{profile.overall === null ? "—" : faDigits(profile.overall)}</div></div>
                <div><div className="smallcaps text-[10px] text-washi-faint">رتبه</div><div className="font-display mt-1 text-2xl">{profile.rank.grade}</div></div>
              </div>
            </aside>
          </div>
        )}
      </section>

      <nav aria-label="بخش‌های پروفایل" className="flex h-14 shrink-0 border-t border-white/10 bg-ink-2">
        <button
          id="tab-summary"
          type="button"
          aria-pressed={view === "summary"}
          aria-controls="profile-panel"
          onClick={() => setView("summary")}
          className={`flex flex-1 items-center justify-center border-t-2 text-sm transition ${view === "summary" ? "border-gold text-gold-bright" : "border-transparent text-washi-dim hover:text-washi"}`}
        >
          نمای کلی
        </button>
        <button
          id="tab-trials"
          type="button"
          aria-pressed={view === "trials"}
          aria-controls="profile-panel"
          onClick={() => setView("trials")}
          className={`flex flex-1 items-center justify-center border-t-2 text-sm transition ${view === "trials" ? "border-gold text-gold-bright" : "border-transparent text-washi-dim hover:text-washi"}`}
        >
          آزمون‌ها
        </button>
      </nav>
    </main>
  );
}
