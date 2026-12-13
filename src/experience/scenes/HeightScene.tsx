"use client";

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
const MIN = 130;
const MAX = 215;

const imperial = (cm: number) => {
  const total = Math.round(cm / 2.54);
  const feet = Math.floor(total / 12);
  const inches = total % 12;
  return `${faDigits(feet)} فوت و ${faDigits(inches)} اینچ`;
};

export function HeightScene() {
  const { state, patch, next } = useJourney();
  const centimeters = state.heightCm;
  const ratio = (centimeters - MIN) / (MAX - MIN);
  const figureHeight = 150 + ratio * 210;
  const gateHeight = 330;

  return (
    <section className="min-h-[calc(100svh-3rem)] px-5 py-8 md:min-h-[calc(100svh-52px)] md:px-14 md:py-12">
      <StageHeading
        kanji="قد"
        kicker="ساخت پروفایل · ۰۲"
        title="قدت چقدره؟"
        lead="خط‌کش رو جابه‌جا کن و قدت رو تنظیم کن. تصویر شخصیتت بدون پس‌زمینه‌ست و هم‌زمان با عدد قدت تغییر می‌کنه؛ این عدد فقط برای نمایش پروفایله."
      />

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)]">
        <div className="panel relative overflow-hidden p-4 sm:p-6">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_120%,rgba(216,69,47,0.12),transparent_62%)]" />
          <div className="relative flex items-end justify-center gap-3 pt-3 sm:gap-6" style={{ height: gateHeight + 36 }}>
            <svg className="absolute right-0 top-0 h-full w-14 sm:w-16" viewBox="0 0 60 400" preserveAspectRatio="none" aria-hidden="true">
              {Array.from({ length: 18 }, (_, index) => {
                const y = 400 - (index / 17) * 400;
                const major = index % 4 === 0;
                return <g key={index}>
                  <line x1={major ? 24 : 34} y1={y} x2="52" y2={y} stroke="#ede4d3" strokeOpacity={major ? 0.55 : 0.22} strokeWidth={major ? 1.6 : 1} />
                  {major && <text x="20" y={y + 4} textAnchor="end" fill="#a49b8a" fontSize="11">{faDigits(Math.round(MIN + (index / 17) * (MAX - MIN)))}</text>}
                </g>;
              })}
            </svg>

            <div className="relative" style={{ height: gateHeight, width: 210 }} aria-hidden="true">
              <div className="absolute left-0 top-0 h-4 w-full bg-washi/25" />
              <div className="absolute left-3 top-6 h-2.5 w-[calc(100%-1.5rem)] bg-washi/15" />
              <div className="absolute left-6 top-0 h-full w-4 bg-washi/15" />
              <div className="absolute right-6 top-0 h-full w-4 bg-washi/15" />
              <div className="absolute bottom-0 left-1/2 h-px w-40 -translate-x-1/2 bg-washi/30" />
              <motion.img
                src={FIGURE[avatarFor(state.gender)]}
                alt=""
                draggable={false}
                className="pointer-events-none absolute bottom-0 left-1/2 z-10 -translate-x-1/2 select-none object-contain object-bottom"
                animate={{ height: figureHeight, width: figureHeight * 0.49 }}
                transition={{ type: "spring", stiffness: 210, damping: 26 }}
              />
              <motion.div className="absolute -left-8 right-[-2rem] z-20 flex items-center gap-2" animate={{ bottom: figureHeight }} transition={{ type: "spring", stiffness: 210, damping: 26 }}>
                <span className="h-px flex-1 bg-shu shadow-[0_0_10px_rgba(240,101,74,0.8)]" />
                <span className="tnum font-display bg-shu px-1.5 py-0.5 text-[11px] font-bold text-white">{faDigits(centimeters)} سانتی‌متر</span>
              </motion.div>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-5">
          <div className="panel p-5 sm:p-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <div className="smallcaps text-washi-faint">قد شما</div>
                <div className="font-display tnum mt-1 text-[clamp(3.5rem,11vw,5.5rem)] leading-none font-extrabold text-washi">
                  {faDigits(centimeters)}<span className="mr-2 font-ui text-lg font-medium text-gold">سانتی‌متر</span>
                </div>
              </div>
              <div className="text-right">
                <div className="smallcaps text-washi-faint">واحد دیگر</div>
                <div className="font-display tnum mt-1 text-base text-washi-dim">{imperial(centimeters)}</div>
              </div>
            </div>
            <input
              type="range" className="rod mt-7" min={MIN} max={MAX} step={1}
              value={centimeters} aria-label="قد بر حسب سانتی‌متر"
              onChange={(event) => {
                const value = Number(event.target.value);
                if (value !== state.heightCm) {
                  if (value % 5 === 0) sfx.tick();
                  patch({ heightCm: value });
                }
              }}
            />
            <div className="mt-1 flex justify-between text-[11px] text-washi-faint">
              <span>{faDigits(MIN)} سانتی‌متر</span><span className="smallcaps">بکش تا تنظیم بشه</span><span>{faDigits(MAX)} سانتی‌متر</span>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {[155, 165, 172, 180, 190].map((value) => (
                <button key={value} onClick={() => { patch({ heightCm: value }); sfx.tick(); }} aria-pressed={centimeters === value} className={`tnum rounded-sm border px-3 py-1.5 text-xs transition ${centimeters === value ? "border-gold bg-gold/15 text-gold-bright" : "border-washi/18 text-washi-dim hover:border-washi/50 hover:text-washi"}`}>
                  {faDigits(value)}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-xs text-xs leading-relaxed text-washi-faint">این عدد برای قضاوت پزشکی یا سنجش سلامتی نیست.</p>
            <button onClick={next} className="btn-primary">بریم سراغ وزن <span aria-hidden>←</span></button>
          </div>
        </div>
      </div>
    </section>
  );
}
