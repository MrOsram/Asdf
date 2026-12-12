"use client";

import { assetUrl } from "@/lib/site";

import { motion } from "framer-motion";
import { useState } from "react";
import { useJourney } from "../JourneyContext";
import { StageHeading, ease } from "../ui/atoms";
import { sfx } from "@/lib/sfx";
import type { AvatarKey, Gender } from "@/lib/types";

const OPTIONS: {
  key: Gender;
  avatar: AvatarKey;
  img: string;
  jp: string;
  en: string;
  desc: string;
}[] = [
  {
    key: "male",
    avatar: "male",
    img: assetUrl("portrait-male.jpg"),
    jp: "男",
    en: "Male",
    desc: "Steady stance, drawn blade — the front-line discipline.",
  },
  {
    key: "female",
    avatar: "female",
    img: assetUrl("portrait-female.jpg"),
    jp: "女",
    en: "Female",
    desc: "Light on the stone — precision over brute force.",
  },
  {
    key: "undisclosed",
    avatar: "neutral",
    img: assetUrl("portrait-neutral.jpg"),
    jp: "無",
    en: "Prefer not to disclose",
    desc: "The hooded wanderer — identity stays behind the veil.",
  },
];

export function IdentityScene() {
  const { state, setGender, next } = useJourney();
  const [hover, setHover] = useState<Gender | null>(null);
  const chosen = state.gender;
  const active = hover ?? chosen ?? null;
  const activeOpt = OPTIONS.find((o) => o.key === active) ?? OPTIONS[2];

  const pick = (g: Gender) => {
    setGender(g);
    sfx.chime();
  };

  return (
    <section className="min-h-[calc(100vh-3rem)] px-5 py-10 md:min-h-[calc(100vh-52px)] md:px-14 md:py-14">
      <StageHeading
        kanji="魂"
        kicker="Character Creation · 01"
        title={
          <>
            Who walks
            <br />
            through the gate?
          </>
        }
        lead="Your choice sets the artwork that carries your profile through every trial and onto your final card. It is cosmetic — the trials measure only what you do."
      />

      <div className="mt-9 grid gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        {/* ------------------------------------------- large portrait plate */}
        <div className="relative order-1 min-h-[380px] overflow-hidden border border-washi/15 bg-ink-2 lg:order-none lg:min-h-[520px]">
          <motion.div
            key={activeOpt.key}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease }}
            className="absolute inset-0 bg-cover bg-[center_22%]"
            style={{ backgroundImage: `url(${activeOpt.img})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <div className="font-display text-4xl text-shu-bright">
                  {activeOpt.jp}
                </div>
                <div className="smallcaps mt-1 text-washi-dim">{activeOpt.en}</div>
              </div>
              {chosen === activeOpt.key && (
                <span className="anim-seal grid h-16 w-16 place-items-center rounded-full border-[3px] border-shu font-display text-xl font-bold text-shu">
                  選
                </span>
              )}
            </div>
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-washi-faint">
              {activeOpt.desc}
            </p>
          </div>
        </div>

        {/* ------------------------------------------------------ selector */}
        <div className="order-2 flex flex-col justify-between gap-6 lg:order-none">
          <div className="grid gap-3">
            {OPTIONS.map((o, i) => {
              const isChosen = chosen === o.key;
              return (
                <motion.button
                  key={o.key}
                  initial={{ opacity: 0, x: 26 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.09, duration: 0.55, ease }}
                  onMouseEnter={() => setHover(o.key)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(o.key)}
                  onBlur={() => setHover(null)}
                  onClick={() => pick(o.key)}
                  aria-pressed={isChosen}
                  className={`group relative flex items-center gap-4 border p-3 text-left transition-all duration-300 ${
                    isChosen
                      ? "border-shu bg-shu/10"
                      : "border-washi/15 bg-ink-2/70 hover:border-gold/60 hover:bg-ink-3"
                  }`}
                >
                  <span className="relative h-20 w-16 shrink-0 overflow-hidden border border-washi/15">
                    <span
                      className="absolute inset-0 bg-cover bg-[center_20%] transition duration-500 group-hover:scale-105"
                      style={{
                        backgroundImage: `url(${o.img})`,
                        filter: isChosen ? "none" : "grayscale(65%) brightness(0.8)",
                      }}
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline gap-2">
                      <span className="font-display text-2xl text-gold">{o.jp}</span>
                      <span className="font-display text-lg font-bold text-washi">
                        {o.en}
                      </span>
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-washi-dim">
                      {o.desc}
                    </span>
                  </span>
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-xs transition ${
                      isChosen
                        ? "border-shu bg-shu text-white"
                        : "border-washi/30 text-transparent group-hover:border-washi/60"
                    }`}
                    aria-hidden
                  >
                    ✓
                  </span>
                </motion.button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-xs text-xs leading-relaxed text-washi-faint">
              You can change this before you sign the register at the end.
            </p>
            <button
              disabled={!chosen}
              onClick={next}
              className="btn-primary disabled:opacity-35"
            >
              Lock Identity <span aria-hidden>→</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
