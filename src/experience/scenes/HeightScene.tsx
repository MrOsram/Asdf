"use client";

import { assetUrl } from "@/lib/site";

import { motion } from "framer-motion";
import { useJourney } from "../JourneyContext";
import { StageHeading, ease } from "../ui/atoms";
import { sfx } from "@/lib/sfx";
import type { AvatarKey } from "@/lib/types";

const IMG: Record<AvatarKey, string> = {
  male: assetUrl("portrait-male.jpg"),
  female: assetUrl("portrait-female.jpg"),
  neutral: assetUrl("portrait-neutral.jpg"),
};

const avatarFor = (g: string | null): AvatarKey =>
  g === "male" ? "male" : g === "female" ? "female" : "neutral";

const MIN = 130;
const MAX = 215;

const imperial = (cm: number) => {
  const total = Math.round(cm / 2.54);
  const ft = Math.floor(total / 12);
  const inch = total % 12;
  return `${ft}′ ${inch}″`;
};

export function HeightScene() {
  const { state, patch, next } = useJourney();
  const cm = state.heightCm;
  const t = (cm - MIN) / (MAX - MIN);

  /* the figure literally grows with the value, measured against the gate */
  const figureH = 150 + t * 210;
  const gateH = 330;

  return (
    <section className="min-h-[calc(100vh-3rem)] px-5 py-10 md:min-h-[calc(100vh-52px)] md:px-14 md:py-14">
      <StageHeading
        kanji="丈"
        kicker="Character Creation · 02"
        title="How tall do you stand?"
        lead="Drag the rod. The figure is measured against the temple gate in real time — this calibrates your profile proportions, nothing more."
      />

      <div className="mt-9 grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        {/* ------------------------------------------------ measuring stage */}
        <div className="panel cut-tr relative overflow-hidden p-6">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_120%,rgba(216,69,47,0.14),transparent_60%)]" />
          <div className="relative flex items-end justify-center gap-6 pt-4" style={{ height: gateH + 40 }}>
            {/* ruler */}
            <svg
              className="absolute left-0 top-0 h-full w-16"
              viewBox="0 0 60 400"
              preserveAspectRatio="none"
              aria-hidden
            >
              {Array.from({ length: 18 }, (_, i) => {
                const y = 400 - (i / 17) * 400;
                const major = i % 4 === 0;
                return (
                  <g key={i}>
                    <line
                      x1={major ? 24 : 34}
                      y1={y}
                      x2={52}
                      y2={y}
                      stroke="#ede4d3"
                      strokeOpacity={major ? 0.55 : 0.22}
                      strokeWidth={major ? 1.6 : 1}
                    />
                    {major && (
                      <text
                        x={20}
                        y={y + 4}
                        textAnchor="end"
                        fill="#a49b8a"
                        fontSize="11"
                        fontFamily="Zen Kaku Gothic New, sans-serif"
                      >
                        {Math.round(MIN + (i / 17) * (MAX - MIN))}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* temple gate silhouette */}
            <div
              className="relative"
              style={{ height: gateH, width: 210 }}
              aria-hidden
            >
              <div className="absolute left-0 top-0 h-4 w-full bg-washi/25" />
              <div className="absolute left-3 top-6 h-2.5 w-[calc(100%-1.5rem)] bg-washi/15" />
              <div className="absolute left-6 top-0 h-full w-4 bg-washi/15" />
              <div className="absolute right-6 top-0 h-full w-4 bg-washi/15" />
              <div className="absolute bottom-0 left-1/2 h-px w-40 -translate-x-1/2 bg-washi/30" />

              {/* the figure */}
              <motion.div
                className="absolute bottom-0 left-1/2 -translate-x-1/2 overflow-hidden"
                animate={{ height: figureH, width: figureH * 0.62 }}
                transition={{ type: "spring", stiffness: 210, damping: 26 }}
                style={{ clipPath: "polygon(0 100%, 0 8%, 50% 0, 100% 8%, 100% 100%)" }}
              >
                <div
                  className="h-full w-full bg-cover bg-[center_18%]"
                  style={{ backgroundImage: `url(${IMG[avatarFor(state.gender)]})` }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
              </motion.div>

              {/* live height line */}
              <motion.div
                className="absolute -left-8 right-[-2rem] flex items-center gap-2"
                animate={{ bottom: figureH }}
                transition={{ type: "spring", stiffness: 210, damping: 26 }}
              >
                <span className="h-px flex-1 bg-shu shadow-[0_0_10px_rgba(240,101,74,0.8)]" />
                <span className="tnum font-display bg-shu px-1.5 py-0.5 text-[11px] font-bold text-white">
                  {cm} cm
                </span>
              </motion.div>
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------ readout */}
        <div className="flex flex-col justify-between gap-6">
          <div className="panel cut-bl p-6">
            <div className="flex items-end justify-between">
              <div>
                <div className="smallcaps text-washi-faint">Stature</div>
                <div className="font-display tnum mt-1 text-[clamp(3.6rem,11vw,5.5rem)] leading-none font-extrabold text-washi">
                  {cm}
                  <span className="ml-2 font-ui text-xl font-medium text-gold">cm</span>
                </div>
              </div>
              <div className="text-right">
                <div className="smallcaps text-washi-faint">Imperial</div>
                <div className="font-display tnum mt-1 text-2xl text-washi-dim">
                  {imperial(cm)}
                </div>
              </div>
            </div>

            <input
              type="range"
              className="rod mt-7"
              min={MIN}
              max={MAX}
              step={1}
              value={cm}
              aria-label="Height in centimetres"
              onChange={(e) => {
                const v = Number(e.target.value);
                if (v !== state.heightCm) {
                  if (v % 5 === 0) sfx.tick();
                  patch({ heightCm: v });
                }
              }}
            />
            <div className="mt-1 flex justify-between text-[11px] text-washi-faint">
              <span>{MIN} cm</span>
              <span className="smallcaps">drag to measure</span>
              <span>{MAX} cm</span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {[155, 165, 172, 180, 190].map((v) => (
                <button
                  key={v}
                  onClick={() => {
                    patch({ heightCm: v });
                    sfx.tick();
                  }}
                  className={`tnum border px-3 py-1.5 text-xs transition ${
                    cm === v
                      ? "border-gold bg-gold/15 text-gold-bright"
                      : "border-washi/18 text-washi-dim hover:border-washi/50 hover:text-washi"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <p className="max-w-xs text-xs leading-relaxed text-washi-faint">
              Numbers only — no health claim is made from your stature.
            </p>
            <button onClick={next} className="btn-primary">
              Set Stature <span aria-hidden>→</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
