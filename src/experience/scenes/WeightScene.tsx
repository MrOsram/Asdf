"use client";

import Image from "next/image";
import { assetUrl } from "@/lib/site";
import { faDigits } from "@/lib/format";
import { motion } from "framer-motion";
import { useJourney } from "../JourneyContext";
import { StageHeading, ease } from "../ui/atoms";
import { sfx } from "@/lib/sfx";
import type { AvatarKey } from "@/lib/types";

const FIGURE: Record<AvatarKey, string> = {
  male: assetUrl("figure-male.png"),
  female: assetUrl("figure-female.png"),
  neutral: assetUrl("figure-neutral.png"),
};
const avatarFor = (gender: string | null): AvatarKey =>
  gender === "male" ? "male" : gender === "female" ? "female" : "neutral";
const MIN = 35;
const MAX = 180;

export function WeightScene() {
  const { state, patch, next } = useJourney();
  const kilograms = state.weightKg;
  const ratio = (kilograms - MIN) / (MAX - MIN);
  const angle = -16 + ratio * 32;
  const pounds = Math.round(kilograms * 2.20462);

  return (
    <section className="min-h-[calc(100svh-3rem)] px-5 py-8 md:min-h-[calc(100svh-52px)] md:px-14 md:py-12">
      <StageHeading
        kanji="وزن"
        kicker="ساخت پروفایل · ۰۳"
        title="وزنت چقدره؟"
        lead="عدد رو با خط‌کش تنظیم کن. تصویر شخصیتت بدون پس‌زمینه‌ست؛ این اطلاعات هم فقط توی همین پروفایل می‌مونه و برای قضاوت یا سنجش سلامتی استفاده نمی‌شه."
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)]">
        <div className="panel relative overflow-hidden p-4 sm:p-6">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(201,164,76,0.12),transparent_62%)]" />
          <div className="relative grid min-h-[300px] grid-cols-[minmax(96px,.52fr)_minmax(0,1fr)] items-center gap-1 py-7 sm:min-h-[340px] sm:gap-3">
            <Image
              src={FIGURE[avatarFor(state.gender)]}
              alt="شخصیت انتخاب‌شده، بدون پس‌زمینه"
              width={560}
              height={1160}
              unoptimized
              draggable={false}
              className="h-[245px] w-full select-none object-contain object-bottom sm:h-[290px]"
            />
            <svg viewBox="0 0 520 300" className="w-full max-w-[520px]" aria-label="ترازوی سنتی که با تغییر وزن تنظیم می‌شود" role="img">
              <rect x="252" y="120" width="16" height="140" fill="#20252e" />
              <path d="M214 262 h92 l-14 -30 h-64 z" fill="#161a21" stroke="#ede4d3" strokeOpacity="0.16" />
              <rect x="196" y="260" width="128" height="10" fill="#0e1116" stroke="#ede4d3" strokeOpacity="0.2" />
              <motion.g animate={{ rotate: angle }} transition={{ type: "spring", stiffness: 140, damping: 20 }} style={{ transformOrigin: "260px 126px" }}>
                <rect x="80" y="120" width="360" height="9" rx="2" fill="#8e2a1c" />
                <rect x="80" y="120" width="360" height="4" fill="#d8452f" fillOpacity="0.7" />
                <circle cx="260" cy="125" r="9" fill="#c9a44c" /><circle cx="260" cy="125" r="3.5" fill="#08090b" />
                <line x1="96" y1="126" x2="96" y2="176" stroke="#a49b8a" strokeWidth="2" />
                <path d="M66 176 h60 l-12 26 h-36 z" fill="#161a21" stroke="#c9a44c" strokeOpacity="0.6" />
                <text x="96" y="228" textAnchor="middle" fill="#a49b8a" fontSize="13">وزن</text>
                <line x1="424" y1="126" x2="424" y2="170" stroke="#a49b8a" strokeWidth="2" />
                <rect x="406" y="170" width="36" height="34" fill="#20252e" stroke="#ede4d3" strokeOpacity="0.3" />
                <motion.text x="424" y="193" textAnchor="middle" fill="#ede4d3" fontSize="13" fontWeight="700" animate={{ opacity: [0.6, 1, 0.6] }} transition={{ duration: 3, repeat: Infinity }}>تراز</motion.text>
              </motion.g>
              <path d="M120 92 A150 150 0 0 1 400 92" fill="none" stroke="#ede4d3" strokeOpacity="0.18" strokeDasharray="2 7" />
            </svg>
            <div className="absolute inset-x-0 bottom-0 flex justify-center gap-5 text-[10px] text-washi-faint sm:gap-7 sm:text-[11px]">
              <span>حداقل {faDigits(MIN)} کیلو</span><span className="smallcaps text-gold">ترازوی شاهینی</span><span>حداکثر {faDigits(MAX)} کیلو</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-5">
          <div className="panel p-5 sm:p-6">
            <div className="flex items-end justify-between gap-4">
              <div><div className="smallcaps text-washi-faint">وزن انتخابی</div><div className="font-display tnum mt-1 text-[clamp(3.4rem,10vw,5.3rem)] leading-none font-extrabold text-washi">{faDigits(kilograms)}<span className="mr-2 font-ui text-lg font-medium text-gold">کیلو</span></div></div>
              <div className="text-right"><div className="smallcaps text-washi-faint">به پوند</div><div className="font-display tnum mt-1 text-xl text-washi-dim">{faDigits(pounds)} پوند</div></div>
            </div>
            <input type="range" className="rod mt-7" min={MIN} max={MAX} step={1} value={kilograms} aria-label="وزن به کیلوگرم" onChange={(event) => {
              const value = Number(event.target.value);
              if (value !== state.weightKg) { if (value % 5 === 0) sfx.tick(); patch({ weightKg: value }); }
            }} />
            <div className="mt-1 flex justify-between text-[11px] text-washi-faint"><span>{faDigits(MIN)} کیلو</span><span className="smallcaps">بکش تا تنظیم بشه</span><span>{faDigits(MAX)} کیلو</span></div>
            <div className="mt-5 flex flex-wrap gap-2">
              {[50, 60, 70, 80, 95].map((value) => (
                <button key={value} onClick={() => { patch({ weightKg: value }); sfx.tick(); }} aria-pressed={kilograms === value} className={`tnum rounded-sm border px-3 py-1.5 text-xs transition ${kilograms === value ? "border-gold bg-gold/15 text-gold-bright" : "border-washi/18 text-washi-dim hover:border-washi/50 hover:text-washi"}`}>{faDigits(value)}</button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-xs text-xs leading-relaxed text-washi-faint">نه شاخص تودهٔ بدنی، نه نمره و نه قضاوت؛ فقط یک عدد برای پروفایلت.</p>
            <button onClick={next} className="btn-primary">بریم سراغ آزمون‌ها <span aria-hidden>←</span></button>
          </div>
        </div>
      </div>
      <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8, ease, delay: 0.3 }} className="mt-8 h-px origin-right bg-gradient-to-l from-gold/70 via-shu/60 to-transparent" />
    </section>
  );
}
