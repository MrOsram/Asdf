"use client";

import { assetUrl } from "@/lib/site";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { useJourney } from "../JourneyContext";
import { sfx, unlockAudio } from "@/lib/sfx";
import { ease } from "../ui/atoms";

const LINES: { who: string; jp: string; text: string }[] = [
  {
    who: "Kagemaru",
    jp: "影丸",
    text: "Above the cloud line there is a temple that keeps no register of names — only of trials.",
  },
  {
    who: "Kagemaru",
    jp: "影丸",
    text: "I am Kagemaru. Long ago I was measured on these same stones, and the measurement was not kind.",
  },
  {
    who: "Kagemaru",
    jp: "影丸",
    text: "Four challenges stand between you and your true measure: the hand, the mind, the memory, and the stillness of the heart.",
  },
  {
    who: "Kagemaru",
    jp: "影丸",
    text: "They will not flatter you. They will only tell the truth.",
  },
  {
    who: "Kagemaru",
    jp: "影丸",
    text: "Step through the gate. Show me who you are.",
  },
];

function Typewriter({ text, onDone }: { text: string; onDone: () => void }) {
  const [n, setN] = useState(0);
  const doneRef = useRef(false);
  /* keep the callback in a ref so a new inline arrow never restarts the typing */
  const cb = useRef(onDone);
  cb.current = onDone;

  useEffect(() => {
    setN(0);
    doneRef.current = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setN(text.length);
      if (!doneRef.current) {
        doneRef.current = true;
        cb.current();
      }
      return;
    }
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setN(i);
      if (i >= text.length) {
        window.clearInterval(id);
        if (!doneRef.current) {
          doneRef.current = true;
          cb.current();
        }
      }
    }, 26);
    return () => window.clearInterval(id);
  }, [text]);

  return (
    <span>
      {text.slice(0, n)}
      {n < text.length && <span className="anim-caret text-shu-bright">▌</span>}
    </span>
  );
}

export function IntroScene() {
  const { next } = useJourney();
  const [phase, setPhase] = useState<"title" | "dialogue" | "invite">("title");
  const [line, setLine] = useState(0);
  const [typed, setTyped] = useState(false);
  const [held, setHeld] = useState(false);
  const holdRef = useRef<number | null>(null);

  const advance = useCallback(() => {
    if (!typed) return;
    if (line < LINES.length - 1) {
      setLine((l) => l + 1);
      setTyped(false);
      sfx.tick();
    } else {
      setPhase("invite");
      sfx.gong();
    }
  }, [typed, line]);

  useEffect(() => {
    if (phase !== "dialogue" || !typed || held) return;
    holdRef.current = window.setTimeout(advance, 2600);
    return () => {
      if (holdRef.current) window.clearTimeout(holdRef.current);
    };
  }, [phase, typed, held, advance]);

  const begin = () => {
    unlockAudio();
    sfx.gong();
    setPhase("dialogue");
  };

  return (
    <section className="relative min-h-[calc(100vh-3rem)] w-full overflow-hidden md:min-h-[calc(100vh-52px)]">
      {/* ---------------------------------------------- environment layers */}
      <motion.div
        initial={{ scale: 1.16, opacity: 0 }}
        animate={{ scale: phase === "title" ? 1.16 : 1.04, opacity: 1 }}
        transition={{ duration: phase === "title" ? 1.4 : 16, ease: "linear" }}
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${assetUrl("intro-gate.svg")})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/45 to-ink/70" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_40%,transparent_10%,rgba(8,9,11,0.75)_85%)]" />

      {/* drifting fog */}
      <div
        aria-hidden
        className="anim-drift absolute -bottom-10 left-0 h-72 w-[130%] bg-[radial-gradient(ellipse_at_50%_100%,rgba(237,228,211,0.14),transparent_70%)] blur-xl"
      />
      <div
        aria-hidden
        className="anim-drift-rev absolute bottom-24 left-0 h-52 w-[130%] bg-[radial-gradient(ellipse_at_40%_100%,rgba(70,104,143,0.18),transparent_70%)] blur-2xl"
      />

      {/* --------------------------------------------------------- content */}
      <div className="relative z-10 flex min-h-[calc(100vh-3rem)] flex-col justify-end px-5 pb-10 pt-24 md:min-h-[calc(100vh-52px)] md:px-14 md:pb-16">
        <AnimatePresence mode="wait">
          {phase === "title" && (
            <motion.div
              key="title"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.6 }}
              className="mb-auto pt-10 md:pt-20"
            >
              <motion.div
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.9, ease }}
                className="mb-7 h-28 w-px origin-top bg-gradient-to-b from-transparent via-gold to-transparent"
              />
              <div className="overflow-hidden">
                <motion.h1
                  initial={{ y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, ease, delay: 0.25 }}
                  className="font-display text-[clamp(3rem,13vw,9rem)] leading-[0.86] font-extrabold tracking-[-0.03em] text-washi"
                >
                  LA LA MOZ
                </motion.h1>
              </div>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9, duration: 0.8 }}
                className="smallcaps-lg mt-5 text-gold"
              >
                The Four Trials · 四つの試練
              </motion.p>
              <motion.button
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.15, duration: 0.6, ease }}
                onClick={begin}
                className="btn-primary mt-9"
              >
                Enter the Gate
                <span aria-hidden>→</span>
              </motion.button>
            </motion.div>
          )}

          {phase === "dialogue" && (
            <motion.div
              key="dialogue"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="max-w-3xl"
            >
              <motion.div
                key={line}
                initial={{ opacity: 0, x: -18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, ease }}
                className="flex items-end gap-4"
              >
                {/* mentor portrait chip */}
                <div className="relative hidden h-24 w-24 shrink-0 overflow-hidden border border-washi/20 sm:block">
                  <div
                    className="absolute inset-0 bg-cover bg-[center_18%]"
                    style={{ backgroundImage: `url(${assetUrl("char-neutral.svg")})` }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <span className="bg-shu px-2 py-0.5 font-display text-[11px] font-bold tracking-[0.2em] text-white">
                      {LINES[line].jp}
                    </span>
                    <span className="smallcaps text-gold">{LINES[line].who}</span>
                  </div>
                  <p
                    onClick={advance}
                    className="font-display mt-3 cursor-pointer text-[clamp(1.15rem,2.6vw,1.85rem)] leading-snug text-washi"
                  >
                    <Typewriter text={LINES[line].text} onDone={() => setTyped(true)} />
                    {typed && (
                      <span className="ml-2 inline-block animate-bounce text-shu-bright">
                        ▾
                      </span>
                    )}
                  </p>
                </div>
              </motion.div>

              <div className="mt-7 flex items-center gap-5">
                <div className="flex gap-1.5">
                  {LINES.map((_, i) => (
                    <span
                      key={i}
                      className={`h-[3px] w-8 transition-colors duration-300 ${
                        i <= line ? "bg-shu" : "bg-washi/20"
                      }`}
                    />
                  ))}
                </div>
                <button
                  onMouseEnter={() => setHeld(true)}
                  onMouseLeave={() => setHeld(false)}
                  onTouchStart={() => setHeld(true)}
                  onTouchEnd={() => setHeld(false)}
                  onClick={() => {
                    if (typed) advance();
                    else setTyped(true);
                  }}
                  className="smallcaps text-washi-faint transition hover:text-washi"
                >
                  {typed ? "Continue ▸" : "Reveal now"}
                </button>
              </div>
            </motion.div>
          )}

          {phase === "invite" && (
            <motion.div
              key="invite"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease }}
              className="max-w-2xl"
            >
              <span className="smallcaps text-gold">The gate is open</span>
              <h2 className="font-display mt-3 text-[clamp(2rem,5vw,3.4rem)] leading-[1.05] font-extrabold">
                First, you choose <span className="text-shu-bright">who you are</span>.
              </h2>
              <p className="mt-4 text-washi-dim">
                Five minutes. Four trials. One profile that could not belong to anyone
                else.
              </p>
              <button onClick={next} className="btn-primary mt-8">
                Begin Character Creation
                <span aria-hidden>→</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* skip */}
      {phase !== "invite" && (
        <button
          onClick={() => {
            unlockAudio();
            next();
          }}
          className="smallcaps absolute right-4 top-4 z-20 border border-washi/25 bg-ink/60 px-3 py-2 text-washi-dim backdrop-blur transition hover:border-washi/60 hover:text-washi md:right-8 md:top-6"
        >
          Skip intro
        </button>
      )}
    </section>
  );
}
