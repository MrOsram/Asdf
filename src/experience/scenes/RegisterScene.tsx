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
  male: assetUrl("portrait-male.jpg"),
  female: assetUrl("portrait-female.jpg"),
  neutral: assetUrl("portrait-neutral.jpg"),
};

function validate(name: string): string | null {
  const value = name.trim();
  if (value.length < 2) return "اسمی که دوست داری روی پروفایلت باشه رو بنویس.";
  if (value.length > 80) return "اسم خیلی طولانیه؛ کوتاه‌ترش کن.";
  return null;
}

export function RegisterScene() {
  const { state, patch, go } = useJourney();
  const [name, setName] = useState(state.displayName);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);

  const profile = useMemo(() => computeProfile(state.results), [state.results]);
  const avatar =
    state.gender === "male" ? "male" : state.gender === "female" ? "female" : "neutral";

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting.current) return;
    const err = validate(name);
    setError(err);
    if (err) {
      sfx.buzz();
      return;
    }

    // Keep the profile in this browser session; no account or server is needed.
    submitting.current = true;
    setBusy(true);
    const playerId = typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `local-${Date.now().toString(36)}`;
    patch({ displayName: name.trim(), phone: "", playerId });
    sfx.flourish();
    go("sealed");
  };

  const field =
    "w-full rounded-sm border border-white/10 bg-ink/55 px-4 py-3.5 font-ui text-base text-washi outline-none transition placeholder:text-washi-faint/70 focus:border-gold/70 focus:bg-ink-2";

  return (
    <section className="relative min-h-[calc(100dvh-3.5rem)] overflow-hidden md:min-h-[calc(100dvh-3.5rem)]">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-45"
        style={{ backgroundImage: `url(${assetUrl("journey-hero.jpg")})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/92 to-ink" />

      <div className="relative mx-auto grid max-w-6xl gap-4 px-4 py-4 sm:px-5 md:px-10 md:py-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
        <div>
          <StageHeading
            title="پروفایلت رو بساز."
            lead="یه اسم کوتاه برای پروفایلت انتخاب کن."
          />

          <form onSubmit={submit} className="mt-4 max-w-lg border border-white/10 bg-ink-2/75 p-4 backdrop-blur-md sm:p-5" noValidate>
            <label className="smallcaps block text-gold" htmlFor="reg-name">
              اسم روی پروفایل
            </label>
            <input
              id="reg-name"
              className={`${field} mt-2`}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
              placeholder="مثلاً: سارا یا آرش"
              autoComplete="name"
              maxLength={80}
              required
            />

            <p className="mt-3 text-xs leading-relaxed text-washi-dim">
              پروفایل فقط تا پایان این نشست در همین مرورگر می‌مونه؛ حساب کاربری لازم نیست.
            </p>

            {error && (
              <motion.p
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                role="alert"
                className="mt-4 border-r-2 border-shu bg-shu/10 px-3 py-2 text-sm text-shu-bright"
              >
                {error}
              </motion.p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-4">
              <button type="submit" disabled={busy} className="btn-primary w-full sm:w-auto">
                {busy ? "دارم پروفایلت رو می‌سازم…" : "ساخت پروفایل"}
                {!busy && <span aria-hidden>←</span>}
              </button>
            </div>
          </form>
        </div>

        <div className="mx-auto hidden self-start lg:sticky lg:top-24 lg:block">
          <PlayerCard
            name={name.trim() || "بی‌نام"}
            portrait={AVATAR[avatar]}
            rank={profile.rank}
            overall={profile.overall}
            axes={profile.axes}
            achievements={achievementsFor(state.results)}
            subtitle="پیش‌نمایش پروفایل"
          />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- sealed --- */

export function SealedScene() {
  const { state } = useJourney();
  const router = useRouter();

  return (
    <section className="relative flex min-h-[calc(100dvh-3.5rem)] items-center justify-center overflow-hidden px-5 py-6">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center opacity-25"
        style={{ backgroundImage: `url(${assetUrl("journey-hero.jpg")})` }}
      />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-ink/80 to-ink" />

      <div className="relative mx-auto max-w-xl text-center">
        <span aria-hidden="true" className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-gold/50 text-2xl text-gold">✓</span>
        <div className="smallcaps mt-5 text-gold">پروفایل آماده‌ست</div>
        <h1 className="font-display mt-2 text-[clamp(1.8rem,5vw,3rem)] font-bold text-washi">
          {state.displayName}، مسیرت تموم شد.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-washi-dim">
          نتیجه‌ها تا پایان این نشست در همین مرورگر می‌مونن.
        </p>
        <button
          onClick={() => router.push(`/home?p=${state.playerId ?? ""}`)}
          className="btn-primary mt-7 w-full sm:w-auto"
        >
          دیدن کارنامه <span aria-hidden>←</span>
        </button>
      </div>
    </section>
  );
}
