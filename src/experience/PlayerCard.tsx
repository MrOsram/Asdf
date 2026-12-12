"use client";

import { motion } from "framer-motion";
import { assetUrl } from "@/lib/site";
import { faDigits } from "@/lib/format";
import type { RadarAxis } from "@/lib/scoring";
import type { RankBadge } from "@/lib/scoring";

/**
 * The LaLaMoz character card — an original design (washi paper, gold leaf,
 * vermillion seal). No third-party card art or branding is referenced.
 */
export function PlayerCard({
  name,
  portrait,
  rank,
  overall,
  axes,
  subtitle = "آزمون‌های پنج‌گانه",
  animate = true,
  className = "",
  achievements = [],
}: {
  name: string;
  portrait: string;
  rank: RankBadge;
  overall: number | null;
  axes: RadarAxis[];
  subtitle?: string;
  animate?: boolean;
  className?: string;
  achievements?: { jp: string; label: string }[];
}) {
  const Wrap = animate ? motion.div : "div";
  const wrapProps = animate
    ? {
        initial: { opacity: 0, y: 46, rotateX: 14 },
        animate: { opacity: 1, y: 0, rotateX: 0 },
        transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] as const, delay: 0.2 },
      }
    : {};

  return (
    <Wrap
      {...(wrapProps as object)}
      className={`relative aspect-[3/4.15] w-full max-w-[340px] overflow-hidden border shadow-[0_50px_90px_-40px_rgba(0,0,0,0.95)] ${className}`}
      style={{
        borderColor: `${rank.hex}99`,
        backgroundImage: `url(${assetUrl("washi-gold.svg")})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* ink wash so the paper reads as lacquer, not stationery */}
      <div className="absolute inset-0 bg-gradient-to-b from-ink/92 via-ink/70 to-ink/96" />
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background: `radial-gradient(ellipse at 50% 0%, ${rank.hex}55, transparent 62%)`,
        }}
      />

      <div className="relative flex h-full flex-col p-4">
        {/* header */}
        <div className="flex items-start justify-between">
          <div>
            <div className="smallcaps text-[9px] text-washi-faint">لالاموز · 拉</div>
            <div className="font-display text-[13px] font-bold tracking-[0.24em] text-washi">
              {subtitle}
            </div>
          </div>
          <div
            className="grid h-12 w-12 place-items-center border-2 font-display text-2xl font-extrabold"
            style={{ borderColor: rank.hex, color: rank.hex }}
            title={rank.name}
          >
            {rank.grade}
          </div>
        </div>

        {/* portrait */}
        <div className="relative mt-3 flex-1 overflow-hidden border border-washi/15">
          <div
            className="absolute inset-0 bg-cover bg-[center_18%]"
            style={{ backgroundImage: `url(${portrait})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent" />
          <div
            className="absolute inset-x-0 bottom-0 h-1"
            style={{ background: rank.hex }}
          />

          {/* overall */}
          <div className="absolute bottom-2 left-3 right-3 flex items-end justify-between">
            <div className="min-w-0">
              <div className="smallcaps text-[9px] text-gold">امتیاز کلی</div>
              <div
                className="font-display tnum text-[64px] leading-[0.85] font-extrabold"
                style={{ color: rank.hex, textShadow: "0 6px 26px rgba(0,0,0,0.85)" }}
              >
                {overall === null ? "—" : faDigits(overall)}
              </div>
            </div>
            <div
              className="anim-seal grid h-14 w-14 shrink-0 place-items-center rounded-full border-[3px] font-display text-xl font-bold"
              style={{ borderColor: "#d8452f", color: "#f0654a" }}
            >
              {rank.jp}
            </div>
          </div>
        </div>

        {/* identity */}
        <div className="mt-3">
          <div className="truncate font-display text-2xl font-extrabold leading-tight text-washi">
            {name}
          </div>
          <div className="smallcaps text-[10px]" style={{ color: rank.hex }}>
            {rank.name}
          </div>
        </div>

        {/* achievement seals */}
        {achievements.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {achievements.map((a) => (
              <span
                key={a.label}
                title={a.label}
                className="grid h-7 w-7 place-items-center border font-display text-[13px] font-bold"
                style={{ borderColor: `${rank.hex}99`, color: rank.hex }}
              >
                {a.jp}
                <span className="sr-only">{a.label}</span>
              </span>
            ))}
          </div>
        )}

        {/* six axes */}
        <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5">
          {axes.map((a) => (
            <div key={a.key} className="flex items-center gap-2">
              <span className="w-[74px] shrink-0 text-[10px] tracking-[0.1em] text-washi-dim uppercase">
                {a.label}
              </span>
              <span className="relative h-[5px] flex-1 bg-washi/15">
                <motion.span
                  className="absolute inset-y-0 right-0"
                  style={{ background: rank.hex }}
                  initial={{ width: 0 }}
                  animate={{ width: `${a.value ?? 0}%` }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.6 }}
                />
              </span>
              <span className="tnum w-6 text-right text-[11px] font-bold text-washi">
                {a.value === null ? "—" : faDigits(a.value)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* corner cut */}
      <div
        className="absolute right-0 top-0 h-6 w-6"
        style={{ background: rank.hex, clipPath: "polygon(100% 0, 0 0, 100% 100%)" }}
      />
    </Wrap>
  );
}
