"use client";

import { motion } from "framer-motion";
import { useJourney } from "../JourneyContext";
import { StageHeading, ease } from "../ui/atoms";
import { sfx } from "@/lib/sfx";

const MIN = 35;
const MAX = 180;

export function WeightScene() {
  const { state, patch, next } = useJourney();
  const kg = state.weightKg;
  const t = (kg - MIN) / (MAX - MIN);

  /* a Japanese steelyard beam (tenbin) tilts with the load */
  const angle = -16 + t * 32;
  const lb = Math.round(kg * 2.20462);

  return (
    <section className="min-h-[calc(100vh-3rem)] px-5 py-10 md:min-h-[calc(100vh-52px)] md:px-14 md:py-14">
      <StageHeading
        kanji="衡"
        kicker="Character Creation · 03"
        title="What load do you carry?"
        lead="Set the weight on the beam. It balances your profile proportions — it is a number, not a judgement, and it is never used to describe your health."
      />

      <div className="mt-9 grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        {/* --------------------------------------------------- beam stage */}
        <div className="panel cut-tr relative overflow-hidden p-6">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(201,164,76,0.12),transparent_60%)]" />

          <div className="relative grid place-items-center py-8" style={{ minHeight: 300 }}>
            <svg viewBox="0 0 520 300" className="w-full max-w-[520px]" aria-hidden>
              {/* post */}
              <rect x="252" y="120" width="16" height="140" fill="#20252e" />
              <path d="M214 262 h92 l-14 -30 h-64 z" fill="#161a21" stroke="#ede4d3" strokeOpacity="0.16" />
              <rect x="196" y="260" width="128" height="10" fill="#0e1116" stroke="#ede4d3" strokeOpacity="0.2" />

              {/* beam */}
              <motion.g
                animate={{ rotate: angle }}
                transition={{ type: "spring", stiffness: 140, damping: 20 }}
                style={{ transformOrigin: "260px 126px" }}
              >
                <rect x="80" y="120" width="360" height="9" rx="2" fill="#8e2a1c" />
                <rect x="80" y="120" width="360" height="4" fill="#d8452f" fillOpacity="0.7" />
                {/* fulcrum marker */}
                <circle cx="260" cy="125" r="9" fill="#c9a44c" />
                <circle cx="260" cy="125" r="3.5" fill="#08090b" />

                {/* hanging pan (left) */}
                <line x1="96" y1="126" x2="96" y2="176" stroke="#a49b8a" strokeWidth="2" />
                <path d="M66 176 h60 l-12 26 h-36 z" fill="#161a21" stroke="#c9a44c" strokeOpacity="0.6" />
                <text
                  x="96"
                  y="228"
                  textAnchor="middle"
                  fill="#a49b8a"
                  fontSize="13"
                  fontFamily="Zen Kaku Gothic New, sans-serif"
                >
                  負 load
                </text>

                {/* counterweight (right) */}
                <line x1="424" y1="126" x2="424" y2="170" stroke="#a49b8a" strokeWidth="2" />
                <rect x="406" y="170" width="36" height="34" fill="#20252e" stroke="#ede4d3" strokeOpacity="0.3" />
                <motion.text
                  x="424"
                  y="193"
                  textAnchor="middle"
                  fill="#ede4d3"
                  fontSize="15"
                  fontWeight="700"
                  fontFamily="Shippori Mincho B1, serif"
                  animate={{ opacity: [0.6, 1, 0.6] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  平衡
                </motion.text>
              </motion.g>

              {/* scale arc */}
              <path
                d="M120 92 A150 150 0 0 1 400 92"
                fill="none"
                stroke="#ede4d3"
                strokeOpacity="0.18"
                strokeDasharray="2 7"
              />
            </svg>

            <div className="absolute inset-x-0 bottom-2 flex justify-center gap-6 text-[11px] text-washi-faint">
              <span>MIN {MIN} kg</span>
              <span className="smallcaps text-gold">tenbin · 天秤</span>
              <span>MAX {MAX} kg</span>
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------ readout */}
        <div className="flex flex-col justify-between gap-6">
          <div className="panel cut-bl p-6">
            <div className="flex items-end justify-between">
              <div>
                <div className="smallcaps text-washi-faint">Load</div>
                <div className="font-display tnum mt-1 text-[clamp(3.6rem,11vw,5.5rem)] leading-none font-extrabold text-washi">
                  {kg}
                  <span className="ml-2 font-ui text-xl font-medium text-gold">kg</span>
                </div>
              </div>
              <div className="text-right">
                <div className="smallcaps text-washi-faint">Pounds</div>
                <div className="font-display tnum mt-1 text-2xl text-washi-dim">{lb} lb</div>
              </div>
            </div>

            <input
              type="range"
              className="rod mt-7"
              min={MIN}
              max={MAX}
              step={1}
              value={kg}
              aria-label="Weight in kilograms"
              onChange={(e) => {
                const v = Number(e.target.value);
                if (v !== state.weightKg) {
                  if (v % 5 === 0) sfx.tick();
                  patch({ weightKg: v });
                }
              }}
            />
            <div className="mt-1 flex justify-between text-[11px] text-washi-faint">
              <span>{MIN} kg</span>
              <span className="smallcaps">drag to balance</span>
              <span>{MAX} kg</span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {[50, 60, 70, 80, 95].map((v) => (
                <button
                  key={v}
                  onClick={() => {
                    patch({ weightKg: v });
                    sfx.tick();
                  }}
                  className={`tnum border px-3 py-1.5 text-xs transition ${
                    kg === v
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
              No BMI, no grade, no shame — this value only balances your profile.
            </p>
            <button onClick={next} className="btn-primary">
              Balance the Beam <span aria-hidden>→</span>
            </button>
          </div>
        </div>
      </div>

      {/* motion flourish */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.8, ease, delay: 0.3 }}
        className="mt-8 h-px origin-left bg-gradient-to-r from-gold/70 via-shu/60 to-transparent"
      />
    </section>
  );
}
