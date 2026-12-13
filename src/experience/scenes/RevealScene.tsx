"use client";

import { assetUrl } from "@/lib/site";
import { faDigits } from "@/lib/format";
import { motion } from "framer-motion";
import { useEffect, useMemo } from "react";
import { useJourney } from "../JourneyContext";
import { RadarChart } from "../ui/RadarChart";
import { CountNumber } from "../ui/atoms";
import { computeProfile } from "@/lib/scoring";
import { sfx } from "@/lib/sfx";

export function RevealScene() {
  const { state, next } = useJourney();
  const profile = useMemo(() => computeProfile(state.results), [state.results]);
  const present = profile.axes.filter((axis) => axis.value !== null).length;

  useEffect(() => {
    sfx.flourish();
  }, []);

  return (
    <section className="relative flex min-h-[calc(100dvh-3.5rem)] flex-col overflow-hidden px-4 py-4 sm:px-5 md:px-10 md:py-5">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center opacity-25"
        style={{ backgroundImage: `url(${assetUrl("journey-hero.jpg")})` }}
      />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-ink/80 to-ink" />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col">
        <div className="flex items-baseline gap-3">
          <span className="smallcaps text-gold">جمع‌بندی مسیر</span>
          <span className="text-xs text-washi-faint">{faDigits(present)} مهارت از ۶</span>
        </div>
        <h1 className="font-display mt-1 text-[clamp(1.8rem,4.8vw,3.2rem)] leading-tight font-extrabold text-washi">
          این تصویرِ امروز توئه.
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-washi-dim">
          نتیجه فقط از آزمون‌هایی حساب شده که انجام دادی؛ مهارت‌های دیگر امتیاز نگرفته‌اند.
        </p>

        <div className="mt-4 grid min-h-0 flex-1 items-center gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
          <div className="panel mx-auto flex w-full max-w-[440px] flex-col items-center p-3 sm:p-5 lg:max-w-none">
            <div className="mb-2 flex w-full items-center justify-between gap-3">
              <div>
                <div className="smallcaps text-washi-faint">امتیاز کلی</div>
                <div className="font-display tnum text-4xl font-extrabold text-shu-bright">
                  <CountNumber value={profile.overall ?? 0} duration={900} />
                </div>
              </div>
              <div className="text-left">
                <div className="smallcaps text-washi-faint">رتبه</div>
                <div className="font-display text-xl font-bold" style={{ color: profile.rank.hex }}>
                  {profile.rank.grade} · {profile.rank.name}
                </div>
              </div>
            </div>
            <div className="w-full max-w-[270px] sm:max-w-[340px] lg:max-w-[400px]">
              <RadarChart axes={profile.axes} />
            </div>
            <p className="mt-1 text-center text-xs leading-relaxed text-washi-dim">
              {profile.rank.note}
            </p>
          </div>

          <div className="hidden text-center lg:block">
            <div className="mx-auto grid h-20 w-20 place-items-center rounded-full border text-3xl font-bold" style={{ borderColor: profile.rank.hex, color: profile.rank.hex }}>
              {profile.rank.symbol}
            </div>
            <p className="font-display mt-4 text-2xl font-bold text-washi">پروفایل تو آمادهٔ تکمیله</p>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-washi-dim">
              برای دیدن کارنامهٔ کامل، فقط یک اسم برای پروفایلت انتخاب کن.
            </p>
          </div>
        </div>

        <div className="relative z-10 mt-3 flex justify-center">
          <button onClick={next} className="btn-primary w-full sm:w-auto">
            کامل کردن پروفایل <span aria-hidden>←</span>
          </button>
        </div>
      </div>
    </section>
  );
}
