"use client";

import { assetUrl } from "@/lib/site";
import { faDigits } from "@/lib/format";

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

const cleanPhone = (value: string) => value
  .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
  .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
  .replace(/[\s\-().]/g, "");

function validate(name: string, phone: string): string | null {
  const n = name.trim();
  if (n.length < 2) return "اسمی که دوست داری روی پروفایلت باشه رو بنویس.";
  if (n.length > 80) return "اسم خیلی طولانیه؛ کوتاه‌ترش کن.";
  const p = cleanPhone(phone);
  if (p && !/^\+?\d{7,15}$/.test(p)) {
    return "شماره رو با ۷ تا ۱۵ رقم وارد کن؛ یا اگه نمی‌خوای، خالی بذارش.";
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
    "w-full rounded-sm border border-white/10 bg-ink/55 px-4 py-3.5 font-ui text-base text-washi outline-none transition placeholder:text-washi-faint/70 focus:border-gold/70 focus:bg-ink-2";

  return (
    <section className="relative min-h-[calc(100vh-3rem)] overflow-hidden md:min-h-[calc(100vh-52px)]">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-45"
        style={{ backgroundImage: `url(${assetUrl("journey-hero.jpg")})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/92 to-ink" />

      <div className="relative mx-auto grid max-w-6xl gap-10 px-5 py-12 md:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
        <div>
          <StageHeading
            kanji="پ"
            kicker="پایان مسیر · ۰۵"
            title="پروفایلت رو بساز."
            lead="یه اسم برای پروفایلت انتخاب کن. شمارهٔ همراه کاملاً اختیاریه؛ بدون اون هم می‌تونی مسیر رو تموم کنی."
          />

          <form onSubmit={submit} className="mt-8 max-w-lg border border-white/10 bg-ink-2/75 p-5 shadow-2xl backdrop-blur-md sm:p-7" noValidate>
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

            <label className="smallcaps mt-6 flex items-center justify-between text-gold" htmlFor="reg-phone">
              <span>شمارهٔ همراه</span><span className="text-[9px] text-washi-faint">اختیاری</span>
            </label>
            <input
              id="reg-phone"
              className={`${field} mt-2 tnum`}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setError(null);
              }}
              placeholder="+۹۸ ۹۱۲ ۱۲۳ ۴۵۶۷"
              inputMode="tel"
              autoComplete="tel"
            />

            <div className="mt-4 flex items-start gap-3 border border-white/[0.07] bg-white/[0.025] p-4">
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-gold/30 text-xs text-gold" aria-hidden="true"><svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".7" fill="currentColor"/></svg></span>
              <p className="text-xs leading-relaxed text-washi-dim">
                <span className="font-semibold text-washi">اطلاعاتت پیش خودت می‌مونه.</span>{" "}
                شماره اختیاریه و فقط توی همین نشست مرورگر ذخیره می‌شه؛ نه پیامکی میاد، نه اطلاعاتی جایی فرستاده می‌شه.
              </p>
            </div>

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

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button type="submit" disabled={busy} className="btn-primary">
                {busy ? "دارم پروفایلت رو می‌سازم…" : "ساخت پروفایل"}
                {!busy && <span aria-hidden>←</span>}
              </button>
              <button
                type="button"
                onClick={() => go("reveal")}
                className="smallcaps text-washi-faint transition hover:text-washi"
              >
                برگشت به نتیجه‌ها ←
              </button>
            </div>

            <p className="mt-6 text-xs leading-relaxed text-washi-faint">
              تا اینجا {faDigits(Object.keys(state.results).length)} آزمون انجام دادی ·{" "}
              قد: {faDigits(state.heightCm)} سانتی‌متر · وزن: {faDigits(state.weightKg)} کیلو ·{" "}
              {state.gender === "male" ? "مرد" : state.gender === "female" ? "زن" : "ترجیح ندادی بگی"}
            </p>
          </form>
        </div>

        <div className="mx-auto self-start lg:sticky lg:top-24">
          <PlayerCard
            name={name.trim() || "بی‌نام"}
            portrait={AVATAR[avatar]}
            rank={profile.rank}
            overall={profile.overall}
            axes={profile.axes}
            achievements={achievementsFor(state.results)}
            subtitle="پیش‌نمایش پروفایل"
          />
          <p className="mt-4 max-w-[340px] text-center text-xs text-washi-faint">
            با عوض کردن اسمت، پیش‌نمایش هم همون لحظه به‌روز می‌شه.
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
        style={{ backgroundImage: `url(${assetUrl("journey-hero.jpg")})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/85 via-ink/90 to-ink" />

      <div className="relative mx-auto flex max-w-5xl flex-col items-center gap-9 px-5 py-16 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease }}
          className="text-center"
        >
          <div className="smallcaps text-gold">پروفایلت آماده‌ست</div>
          <h1 className="font-display mt-3 text-[clamp(2rem,6vw,4rem)] leading-tight font-extrabold">
            خب {state.displayName}، مسیرت رو تموم کردی!
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-washi-dim">
            نتیجهٔ پنج آزمونت توی پروفایلی که فقط همین نشست مرورگر بهش دسترسی داره ثبت شد.
            {state.phone ? " شمارهٔ همراهت هم خصوصی و تأییدنشده می‌مونه." : " هیچ اطلاعاتی هم جایی فرستاده نشده."}
          </p>
        </motion.div>

        <PlayerCard
          name={state.displayName || "بی‌نام"}
          portrait={AVATAR[avatar]}
          rank={profile.rank}
          overall={profile.overall}
          axes={profile.axes}
          achievements={achievementsFor(state.results)}
          subtitle={`رتبهٔ ${profile.rank.grade} · ${profile.rank.name}`}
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
            دیدن پروفایلم <span aria-hidden>←</span>
          </button>
          <button onClick={reset} className="btn-ghost">
            دوباره از اول شروع کن
          </button>
        </motion.div>
      </div>
    </section>
  );
}
