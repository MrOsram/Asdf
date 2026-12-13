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
      // صفحه بدون دسترسی به حافظهٔ مرورگر هم درست کار می‌کنه.
    }
    setReady(true);
  }, []);

  const profile = useMemo(() => computeProfile(journey.results), [journey.results]);
  const avatar = journey.gender === "male" ? "male" : journey.gender === "female" ? "female" : "neutral";
  const completed = Object.keys(journey.results).length;

  if (!ready) return <main className="h-dvh overflow-hidden bg-ink" aria-busy="true" />;

  return (
    <main className="h-dvh overflow-y-auto overscroll-y-contain bg-ink text-washi">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 grain" />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 vignette" />
      <header className="relative z-10 border-b border-white/[0.08] bg-ink/75 px-5 backdrop-blur-xl md:px-10">
        <div className="mx-auto flex h-[72px] max-w-[1320px] items-center justify-between">
          <Link href="/" className="group flex items-center gap-3" aria-label="لالاموز — برگشت به مسیر">
            <span className="grid h-9 w-9 rotate-45 place-items-center border border-gold/55 transition group-hover:border-gold"><span className="-rotate-45 font-display text-sm text-gold">ل</span></span>
            <span><span className="block font-display text-sm text-washi">لالاموز</span><span className="smallcaps mt-1 block text-[8px] text-washi/40">دفتر مسیر تو</span></span>
          </Link>
          <span className="hidden smallcaps text-[9px] text-washi/45 sm:block">اطلاعاتت فقط توی همین نشست می‌مونه</span>
          <Link href="/" className="group flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-xs text-washi/75 transition hover:border-gold/40 hover:text-washi"><span className="transition-transform group-hover:-translate-x-1">←</span> برگشت به آزمون‌ها</Link>
        </div>
      </header>

      <section className="relative isolate overflow-hidden border-b border-white/[0.08]">
        <div aria-hidden="true" className="absolute inset-0 -z-20 bg-cover bg-[center_44%] opacity-45" style={{ backgroundImage: `url(${assetUrl("journey-hero.jpg")})` }} />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(270deg,rgba(8,9,11,.42),rgba(8,9,11,.94)_68%),linear-gradient(0deg,#08090b,transparent_55%)]" />
        <div className="mx-auto grid min-h-[430px] max-w-[1320px] items-center gap-12 px-5 py-14 md:px-10 lg:grid-cols-[1fr_340px] lg:py-20">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3"><span className="h-px w-8 bg-shu-bright" /><span className="smallcaps text-gold-bright">مسیر تو · {faDigits(completed)} از ۵ آزمون</span></div>
            <h1 className="font-display mt-6 text-[clamp(2.8rem,6.2vw,5.8rem)] font-medium leading-[1.15]">{journey.displayName ? <>خوش اومدی،<br /><span className="text-gold-bright">{journey.displayName}.</span></> : <>فصل تازه‌ات<br /><span className="text-gold-bright">از اینجا شروع می‌شه.</span></>}</h1>
            <p className="mt-6 max-w-xl text-sm leading-7 text-washi/68 md:text-base">با هر آزمون، تصویر روشن‌تری از توانایی‌هات شکل می‌گیره. این پروفایل فقط توی همین نشست مرورگر نگه داشته می‌شه.</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href="/" className="btn-primary group">{journey.stage === "sealed" ? "شروع دوباره" : completed ? "ادامهٔ مسیر" : "شروع مسیر"}<span aria-hidden="true" className="text-lg transition-transform group-hover:-translate-x-1">←</span></Link>
              <span className="smallcaps text-[9px] text-washi/40">بدون حساب کاربری · بدون ارسال اطلاعات</span>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[320px] lg:ml-0">
            <PlayerCard name={journey.displayName || "اسم تو"} portrait={assetUrl(`portrait-${avatar}.jpg`)} rank={profile.rank} overall={profile.overall} axes={profile.axes} achievements={achievementsFor(journey.results)} subtitle="پروفایل شخصی" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 py-14 md:px-10 md:py-20">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(330px,.75fr)]">
          <div>
            <div className="flex items-end justify-between gap-5 border-b border-white/10 pb-5">
              <div><div className="smallcaps text-gold">۰۱ / کارنامه</div><h2 className="font-display mt-3 text-3xl text-washi md:text-4xl">پنج آزمون، یه تصویر از تو.</h2></div>
              <span className="hidden font-display text-4xl text-washi/[0.12] sm:block">آزمون</span>
            </div>
            <div className="mt-3">
              {TRIAL_ORDER.map((key, index) => {
                const result = journey.results[key];
                const trial = TRIALS[key];
                return <div key={key} className="group grid grid-cols-[42px_minmax(0,1fr)_76px] items-center gap-4 border-b border-white/[0.07] py-5 transition-colors hover:bg-white/[0.025] sm:grid-cols-[48px_minmax(0,1fr)_110px]">
                  <span className="font-display text-lg text-gold/65">{faDigits(index + 1).padStart(2, "۰")}</span>
                  <div className="min-w-0"><div className="truncate text-sm font-medium text-washi/90 sm:text-base">{trial.name}</div><div className="smallcaps mt-1 text-[8px] text-washi/38">{trial.descriptor}</div></div>
                  <div className="text-right"><div className={`tnum font-display text-xl ${result ? "text-gold-bright" : "text-washi/25"}`}>{result ? faDigits(result.score).padStart(2, "۰") : "—"}<span className="mr-1 text-[10px] text-washi/35">از ۱۰۰</span></div><div className="smallcaps mt-1 text-[8px] text-washi/35">{result ? "انجام‌شده" : "باقی‌مونده"}</div></div>
                </div>;
              })}
            </div>
            <div className="mt-8 flex items-center gap-4 border border-white/[0.08] bg-white/[0.025] px-5 py-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-gold/25 text-sm text-gold"><svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".7" fill="currentColor"/></svg></span>
              <p className="text-xs leading-5 text-washi/55">این امتیازها فقط عملکردت توی همین آزمون‌ها رو نشون می‌دن؛ چیزی رو دربارهٔ تو قطعی نمی‌کنن. اطلاعاتت هم از مرورگر بیرون نمی‌ره.</p>
            </div>
          </div>

          <aside>
            <div className="border-b border-white/10 pb-5"><div className="smallcaps text-gold">۰۲ / مهارت‌ها</div><h2 className="font-display mt-3 text-3xl text-washi md:text-4xl">تعادل توانایی‌هات.</h2></div>
            <div className="mt-7 space-y-6">
              {profile.axes.map((axis) => {
                const key = axis.key as AxisKey;
                const label = AXIS_LABELS[key]?.label ?? key;
                const value = axis.value ?? 0;
                return <div key={axis.key}>
                  <div className="mb-2 flex items-baseline justify-between"><span className="text-sm text-washi/78">{label}</span><span className="tnum font-display text-lg text-gold-bright">{axis.value === null ? "—" : faDigits(axis.value)}<span className="mr-1 font-ui text-[9px] text-washi/35">امتیاز</span></span></div>
                  <div className="relative h-[3px] overflow-hidden bg-white/[0.09]"><div className="absolute inset-y-0 right-0 bg-gradient-to-l from-gold/65 to-gold-bright" style={{ width: `${Math.max(0, Math.min(value, 100))}%` }} /></div>
                </div>;
              })}
            </div>
            <div className="mt-10 grid grid-cols-3 divide-x divide-white/10 border-y border-white/10 py-5">
              {[{ label: "امتیاز کلی", value: profile.overall === null ? "—" : faDigits(profile.overall) }, { label: "رتبه", value: profile.rank.grade }, { label: "آزمون‌ها", value: `${faDigits(completed)} از ۵` }].map((item) => <div key={item.label} className="px-4 first:pe-0 last:ps-0"><div className="smallcaps text-[8px] text-washi/40">{item.label}</div><div className="font-display mt-2 text-2xl text-washi">{item.value}</div></div>)}
            </div>
          </aside>
        </div>
      </section>
      <footer className="border-t border-white/[0.08] px-5 py-7 md:px-10"><div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3"><span className="smallcaps text-[8px] text-washi/35">لالاموز · پنج آزمون برای شناخت خودت</span><span className="text-xs text-washi/35">اطلاعاتت تا پایان این نشست توی همین مرورگر می‌مونه.</span></div></footer>
    </main>
  );
}
