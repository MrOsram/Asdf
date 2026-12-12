"use client";

import { assetUrl } from "@/lib/site";

import { motion } from "framer-motion";
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useJourney } from "../JourneyContext";
import { PlayerCard } from "../PlayerCard";
import { StageHeading, ease } from "../ui/atoms";
import { computeProfile } from "@/lib/scoring";
import { achievementsFor } from "@/lib/achievements";
import { sfx } from "@/lib/sfx";

const AVATAR: Record<string, string> = {
  male: assetUrl("char-male.svg"),
  female: assetUrl("char-female.svg"),
  neutral: assetUrl("char-neutral.svg"),
};

const cleanPhone = (v: string) => v.replace(/[\s\-().]/g, "");

function validate(name: string, phone: string): string | null {
  const n = name.trim();
  if (n.length < 2) return "Please enter the name you want on your card.";
  if (n.length > 80) return "That name is too long (80 characters max).";
  const p = cleanPhone(phone);
  if (!/^\+?\d{7,15}$/.test(p)) {
    return "Enter a valid phone number: 7–15 digits, optional leading +.";
  }
  return null;
}

export function RegisterScene() {
  const { state, patch, go } = useJourney();
  const router = useRouter();
  const [name, setName] = useState(state.displayName);
  const [phone, setPhone] = useState(state.phone);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);

  const profile = useMemo(() => computeProfile(state.results), [state.results]);
  const avatar =
    state.gender === "male" ? "male" : state.gender === "female" ? "female" : "neutral";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting.current) return;
    const err = validate(name, phone);
    setError(err);
    if (err) {
      sfx.buzz();
      return;
    }

    // GitHub Pages is static hosting: keep the profile in sessionStorage via
    // JourneyContext, and never send a phone number or trial data to a server.
    submitting.current = true;
    setBusy(true);
    const playerId = typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `local-${Date.now().toString(36)}`;
    patch({ displayName: name.trim(), phone: cleanPhone(phone), playerId });
    sfx.flourish();
    go("sealed");
  };

  const field =
    "w-full border border-washi/22 bg-ink-2/80 px-4 py-3.5 font-ui text-base text-washi outline-none transition placeholder:text-washi-faint focus:border-gold focus:bg-ink-3";

  return (
    <section className="relative min-h-[calc(100vh-3rem)] overflow-hidden md:min-h-[calc(100vh-52px)]">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-45"
        style={{ backgroundImage: `url(${assetUrl("reveal-summit.svg")})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/92 to-ink" />

      <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-12 md:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
        <div>
          <StageHeading
            kanji="名"
            kicker="The Register · 最終"
            title="Sign the register."
            lead="Two lines, no SMS, no code to wait for. Your trials are already recorded — this only attaches them to a name."
          />

          <form onSubmit={submit} className="mt-8 max-w-lg" noValidate>
            <label className="smallcaps block text-gold" htmlFor="reg-name">
              Name on the card
            </label>
            <input
              id="reg-name"
              className={`${field} mt-2`}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
              placeholder="Kenji Arata, or any name you prefer"
              autoComplete="name"
              maxLength={80}
            />

            <label className="smallcaps mt-6 block text-gold" htmlFor="reg-phone">
              Mobile number
            </label>
            <input
              id="reg-phone"
              className={`${field} mt-2 tnum`}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setError(null);
              }}
              placeholder="+81 90 1234 5678"
              inputMode="tel"
              autoComplete="tel"
            />

            <div className="mt-3 flex items-start gap-2 border border-washi/15 bg-ink-2/60 p-3">
              <span className="mt-0.5 text-shu-bright" aria-hidden>
                ◆
              </span>
              <p className="text-xs leading-relaxed text-washi-dim">
                <span className="font-bold text-washi">Not verified — by design.</span>{" "}
                No SMS is sent and no code is requested. Your number and profile stay in
                this browser session only and are not uploaded; the number is never used
                to prove your identity.
              </p>
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                role="alert"
                className="mt-4 border-l-2 border-shu bg-shu/10 px-3 py-2 text-sm text-shu-bright"
              >
                {error}
              </motion.p>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button type="submit" disabled={busy} className="btn-primary">
                {busy ? "Signing…" : "Sign & Enter LaLaMoz"}
                {!busy && <span aria-hidden>→</span>}
              </button>
              <button
                type="button"
                onClick={() => go("reveal")}
                className="smallcaps text-washi-faint transition hover:text-washi"
              >
                ← back to results
              </button>
            </div>

            <p className="mt-6 text-xs leading-relaxed text-washi-faint">
              Saving: {Object.keys(state.results).length} trial results ·{" "}
              {state.heightCm} cm · {state.weightKg} kg ·{" "}
              {state.gender ?? "undisclosed"}.
            </p>
          </form>
        </div>

        <div className="mx-auto self-start lg:sticky lg:top-24">
          <PlayerCard
            name={name.trim() || "Unnamed"}
            portrait={AVATAR[avatar]}
            rank={profile.rank}
            overall={profile.overall}
            axes={profile.axes}
            achievements={achievementsFor(state.results)}
            subtitle="Awaiting signature"
          />
          <p className="mt-4 max-w-[340px] text-center text-xs text-washi-faint">
            Your card updates live as you type.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- sealed --- */

export function SealedScene() {
  const { state, reset } = useJourney();
  const router = useRouter();
  const profile = useMemo(() => computeProfile(state.results), [state.results]);
  const avatar =
    state.gender === "male" ? "male" : state.gender === "female" ? "female" : "neutral";

  return (
    <section className="relative min-h-[calc(100vh-3rem)] overflow-hidden md:min-h-[calc(100vh-52px)]">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${assetUrl("reveal-summit.svg")})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/85 via-ink/90 to-ink" />

      <div className="relative mx-auto flex max-w-5xl flex-col items-center gap-9 px-5 py-16 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease }}
          className="text-center"
        >
          <div className="smallcaps text-gold">Register signed · 完了</div>
          <h1 className="font-display mt-3 text-[clamp(2rem,6vw,4rem)] leading-tight font-extrabold">
            {state.displayName}, your trial is complete.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-washi-dim">
            Local profile <span className="tnum text-washi">{state.playerId?.slice(0, 8)}</span>{" "}
            is ready with your five trial results. This is stored only in this browser session;
            your number is <span className="text-shu-bright">unverified</span> and no message was sent.
          </p>
        </motion.div>

        <PlayerCard
          name={state.displayName || "Unnamed"}
          portrait={AVATAR[avatar]}
          rank={profile.rank}
          overall={profile.overall}
          axes={profile.axes}
          achievements={achievementsFor(state.results)}
          subtitle={`Rank ${profile.rank.grade} · ${profile.rank.name}`}
        />

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5, ease }}
          className="flex flex-wrap items-center justify-center gap-4"
        >
          <button
            onClick={() => router.push(`/home?p=${state.playerId ?? ""}`)}
            className="btn-primary"
          >
            Enter LaLaMoz <span aria-hidden>→</span>
          </button>
          <button onClick={reset} className="btn-ghost">
            Run the trials again
          </button>
        </motion.div>
      </div>
    </section>
  );
}
