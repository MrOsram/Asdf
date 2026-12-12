"use client";

import { assetUrl } from "@/lib/site";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { useJourney } from "../JourneyContext";
import { sfx, unlockAudio } from "@/lib/sfx";
import { ease } from "../ui/atoms";

const LINES = [
  { who: "Kagemaru", jp: "影丸", text: "Above the cloud line, a temple keeps no record of names — only of the trials you choose to face." },
  { who: "Kagemaru", jp: "影丸", text: "I am Kagemaru. I once stood where you stand now, certain I already knew my own measure." },
  { who: "Kagemaru", jp: "影丸", text: "Five trials wait beyond this gate: the hand, the mind, memory, stillness, and sight." },
  { who: "Kagemaru", jp: "影丸", text: "They will not flatter you. They will give you something more useful: a place to begin." },
  { who: "Kagemaru", jp: "影丸", text: "Step forward. Your story is yours to write." },
] as const;

type Phase = "title" | "dialogue" | "invite";

function Typewriter({ text, onDone }: { text: string; onDone: () => void }) {
  const [visible, setVisible] = useState(0);
  const doneRef = useRef(false);
  const callbackRef = useRef(onDone);
  callbackRef.current = onDone;

  useEffect(() => {
    setVisible(0);
    doneRef.current = false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(text.length);
      doneRef.current = true;
      callbackRef.current();
      return;
    }
    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      setVisible(index);
      if (index >= text.length) {
        window.clearInterval(timer);
        if (!doneRef.current) {
          doneRef.current = true;
          callbackRef.current();
        }
      }
    }, 22);
    return () => window.clearInterval(timer);
  }, [text]);

  return <>{text.slice(0, visible)}{visible < text.length && <span aria-hidden className="anim-caret ml-1 text-gold">▍</span>}</>;
}

export function IntroScene() {
  const { next } = useJourney();
  const [phase, setPhase] = useState<Phase>("title");
  const [line, setLine] = useState(0);
  const [typed, setTyped] = useState(false);
  const [held, setHeld] = useState(false);
  const holdRef = useRef<number | null>(null);

  const advance = useCallback(() => {
    if (!typed) return;
    if (line < LINES.length - 1) {
      setLine((current) => current + 1);
      setTyped(false);
      sfx.tick();
    } else {
      setPhase("invite");
      sfx.gong();
    }
  }, [typed, line]);

  useEffect(() => {
    if (phase !== "dialogue" || !typed || held) return;
    holdRef.current = window.setTimeout(advance, 4500);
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
    <section className="relative isolate min-h-[calc(100svh-3rem)] overflow-hidden bg-ink md:min-h-[calc(100svh-52px)]">
      <motion.div
        aria-hidden
        initial={{ scale: 1.08, opacity: 0.55 }}
        animate={{ scale: phase === "title" ? 1.04 : 1, opacity: 1 }}
        transition={{ duration: 18, ease: "linear" }}
        className="absolute inset-0 bg-cover bg-[38%_center] md:bg-center"
        style={{ backgroundImage: `url(${assetUrl("journey-hero.jpg")})` }}
      />
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,9,11,.08)_0%,rgba(8,9,11,.14)_30%,rgba(8,9,11,.78)_53%,#08090b_100%)] max-md:bg-[linear-gradient(180deg,rgba(8,9,11,.16)_0%,rgba(8,9,11,.35)_34%,rgba(8,9,11,.93)_76%,#08090b_100%)]" />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_25%_45%,transparent_5%,rgba(8,9,11,.42)_75%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-5 border border-white/[0.07] md:inset-8" />
      <div aria-hidden className="pointer-events-none absolute bottom-8 left-8 top-8 hidden w-px bg-gradient-to-b from-transparent via-gold/40 to-transparent md:block" />

      <div className="relative mx-auto flex min-h-[calc(100svh-3rem)] max-w-[1600px] items-center px-6 pb-16 pt-20 sm:px-10 md:min-h-[calc(100svh-52px)] md:justify-end md:px-16 lg:px-24">
        <div className="w-full max-w-[590px] md:mr-[3vw]">
          <AnimatePresence mode="wait">
            {phase === "title" && (
              <motion.div key="title" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.65, ease }}>
                <div className="mb-7 flex items-center gap-3">
                  <span className="h-px w-8 bg-shu-bright" />
                  <span className="smallcaps text-gold-bright">A quiet test of who you are</span>
                </div>
                <p className="font-display text-sm tracking-[0.54em] text-washi/65">L A L A M O Z</p>
                <h1 className="font-display mt-4 text-[clamp(3.25rem,7vw,6.6rem)] font-medium leading-[0.92] tracking-[-0.045em] text-washi">
                  The art of<br /><span className="text-gold-bright">your measure.</span>
                </h1>
                <p className="mt-7 max-w-md text-[15px] leading-7 text-washi/72 md:text-base">
                  Five small trials. A clearer view of the strengths you carry — and the ones still waiting to emerge.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button onClick={begin} className="btn-primary group">
                    <span>Begin the journey</span>
                    <span aria-hidden className="text-lg transition-transform group-hover:translate-x-1">↗</span>
                  </button>
                  <span className="smallcaps text-washi/45">About 5 minutes · No account</span>
                </div>
                <div className="mt-12 flex items-center gap-5 border-t border-washi/15 pt-5">
                  <div><div className="font-display text-xl text-washi">05</div><div className="smallcaps mt-1 text-[9px] text-washi/45">Trials</div></div>
                  <span className="h-8 w-px bg-washi/15" />
                  <div><div className="font-display text-xl text-washi">06</div><div className="smallcaps mt-1 text-[9px] text-washi/45">Attributes</div></div>
                  <span className="h-8 w-px bg-washi/15" />
                  <div><div className="font-display text-xl text-washi">01</div><div className="smallcaps mt-1 text-[9px] text-washi/45">Personal profile</div></div>
                </div>
              </motion.div>
            )}

            {phase === "dialogue" && (
              <motion.div key="dialogue" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45, ease }}>
                <div className="smallcaps mb-7 text-gold-bright">Before the first step <span className="ml-2 text-washi/40">— A word from your guide</span></div>
                <motion.div key={line} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45, ease }} className="border-l border-gold/45 pl-5 sm:pl-8">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 overflow-hidden rounded-full border border-gold/35 bg-ink-3 sm:h-14 sm:w-14">
                      <div className="h-full w-full bg-cover bg-[center_20%]" style={{ backgroundImage: `url(${assetUrl("portrait-neutral.jpg")})` }} />
                    </div>
                    <div><div className="smallcaps text-gold">{LINES[line].who}</div><div className="mt-1 font-display text-sm text-washi/50">{LINES[line].jp} <span className="ml-2 font-ui text-xs">Keeper of the pass</span></div></div>
                  </div>
                  <p aria-live="polite" className="font-display mt-7 min-h-[8rem] text-[clamp(1.55rem,3.5vw,2.65rem)] leading-[1.32] text-washi">
                    <Typewriter text={LINES[line].text} onDone={() => setTyped(true)} />
                  </p>
                </motion.div>
                <div className="mt-8 flex flex-wrap items-center justify-between gap-5 border-t border-washi/15 pt-5">
                  <div className="flex items-center gap-2" aria-label={`Story ${line + 1} of ${LINES.length}`}>
                    {LINES.map((_, index) => <span key={index} className={`h-1 transition-all duration-500 ${index === line ? "w-8 bg-gold" : index < line ? "w-4 bg-gold/50" : "w-4 bg-washi/15"}`} />)}
                    <span className="tnum ml-2 text-xs text-washi/45">0{line + 1} / 0{LINES.length}</span>
                  </div>
                  <button onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onTouchStart={() => setHeld(true)} onTouchEnd={() => setHeld(false)} onClick={() => typed ? advance() : setTyped(true)} className="btn-ghost min-w-36">
                    {typed ? line === LINES.length - 1 ? "Finish story" : "Continue" : "Reveal line"}
                    <span aria-hidden>{typed ? "→" : "⌄"}</span>
                  </button>
                </div>
              </motion.div>
            )}

            {phase === "invite" && (
              <motion.div key="invite" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease }}>
                <div className="mb-7 flex items-center gap-3"><span className="h-px w-8 bg-shu-bright" /><span className="smallcaps text-gold-bright">The gate is open</span></div>
                <p className="font-display text-sm tracking-[0.36em] text-washi/55">FIVE TRIALS · ONE PERSONAL JOURNEY</p>
                <h2 className="font-display mt-5 text-[clamp(2.8rem,6vw,5.4rem)] font-medium leading-[0.98] tracking-[-0.035em]">First, choose<br /><span className="text-gold-bright">how you arrive.</span></h2>
                <p className="mt-6 max-w-md text-base leading-7 text-washi/70">There is no perfect score here. Just your own starting point — and a chance to see it more clearly.</p>
                <button onClick={next} className="btn-primary group mt-9"><span>Choose your profile</span><span aria-hidden className="text-lg transition-transform group-hover:translate-x-1">↗</span></button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="absolute bottom-7 left-8 z-10 hidden items-center gap-3 md:flex">
        <span className="h-px w-8 bg-washi/40" /><span className="smallcaps text-[9px] text-washi/45">Walk your own path</span>
      </div>
      {phase !== "invite" && <button onClick={() => { unlockAudio(); next(); }} className="smallcaps absolute right-8 top-7 z-20 rounded-full border border-white/15 bg-ink/30 px-4 py-2.5 text-[9px] text-washi/70 backdrop-blur-md transition hover:border-gold/50 hover:text-washi">Skip introduction <span aria-hidden className="ml-2">↗</span></button>}
    </section>
  );
}
