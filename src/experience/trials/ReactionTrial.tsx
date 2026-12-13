"use client";

import { assetUrl } from "@/lib/site";
import { faDigits } from "@/lib/format";

import { useCallback, useEffect, useRef, useState } from "react";
import { useJourney } from "../JourneyContext";
import { TrialFrame, type StatRow, type TrialPhase } from "./TrialFrame";
import { scoreTrial } from "@/lib/scoring";
import { sfx } from "@/lib/sfx";
import type { TrialResult } from "@/lib/types";

/* =========================================================================
   TRIAL 01 — REACTION TIME · "Fruit & Shadow"
   A genuine canvas arcade game: ballistic fruit, drag-to-slice hit detection
   (segment vs circle), bombs that end the run, particle juice, and reaction
   time measured from the instant a target first becomes visible.
   ========================================================================= */

const GRAVITY = 1650;
const TARGET_HITS = 10;
const TIME_LIMIT = 60_000;

type Kind = "fruit" | "bomb";

interface Obj {
  id: number;
  kind: Kind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  rot: number;
  vr: number;
  hue: number;
  spawnT: number;
  enterT: number | null;
  sliced: boolean;
}

interface Half {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  rot: number;
  vr: number;
  hue: number;
  side: 1 | -1;
  life: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
}

const FRUIT_HUES = [
  { h: 22, s: 82, l: 52, name: "persimmon" },
  { h: 348, s: 68, l: 50, name: "plum" },
  { h: 96, s: 42, l: 46, name: "melon" },
  { h: 44, s: 66, l: 58, name: "pear" },
  { h: 14, s: 74, l: 56, name: "peach" },
];

function FruitGame({ onDone }: { onDone: (m: Record<string, number>) => void }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [hud, setHud] = useState({ hits: 0, missed: 0, bombs: 0, left: 60 });
  const [flash, setFlash] = useState<string | null>(null);

  const stateRef = useRef({
    w: 0,
    h: 0,
    dpr: 1,
    objs: [] as Obj[],
    halves: [] as Half[],
    parts: [] as Particle[],
    trail: [] as { x: number; y: number; t: number }[],
    hits: 0,
    missed: 0,
    bombs: 0,
    reactions: [] as number[],
    nextSpawn: 0,
    startT: 0,
    lastT: 0,
    over: false,
    id: 0,
    pointer: { x: -999, y: -999, px: -999, py: -999 },
  });

  const doneRef = useRef(false);
  /* the loop effect owns hit detection; the pointer effect only feeds it */
  const sliceRef = useRef<(x1: number, y1: number, x2: number, y2: number, t: number) => void>(
    () => {}
  );

  const finish = useCallback(() => {
    const s = stateRef.current;
    if (doneRef.current) return;
    doneRef.current = true;
    s.over = true;
    const acc =
      s.hits + s.missed + s.bombs > 0
        ? (s.hits / (s.hits + s.missed + s.bombs)) * 100
        : 0;
    const avg = s.reactions.length
      ? s.reactions.reduce((a, b) => a + b, 0) / s.reactions.length
      : 0;
    onDone({
      avgReactionMs: Math.round(avg),
      bestReactionMs: s.reactions.length ? Math.round(Math.min(...s.reactions)) : 0,
      hits: s.hits,
      missed: s.missed,
      bombs: s.bombs,
      accuracyPct: Math.round(acc),
      completed: s.hits >= TARGET_HITS ? 1 : 0,
      durationMs: Math.round(performance.now() - s.startT),
    });
  }, [onDone]);

  /* ------------------------------------------------------------- sizing */
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const resize = () => {
      const s = stateRef.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      s.w = w;
      s.h = h;
      s.dpr = dpr;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  /* --------------------------------------------------------------- loop */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const s = stateRef.current;
    s.startT = performance.now();
    s.lastT = s.startT;
    s.nextSpawn = s.startT + 700;
    let raf = 0;
    let hudTick = 0;

    const spawn = (now: number) => {
      const progress = s.hits / TARGET_HITS;
      const bombChance = 0.14 + progress * 0.12;
      const isBomb = Math.random() < bombChance;
      const w = s.w;
      const h = s.h;
      const margin = Math.min(90, w * 0.12);
      const x = margin + Math.random() * Math.max(10, w - margin * 2);
      const apex = (0.5 + Math.random() * 0.34) * h;
      const vy = -Math.sqrt(2 * GRAVITY * apex);
      const dir = (w / 2 - x) * (0.24 + Math.random() * 0.2);
      const hue = FRUIT_HUES[Math.floor(Math.random() * FRUIT_HUES.length)];
      s.objs.push({
        id: s.id++,
        kind: isBomb ? "bomb" : "fruit",
        x,
        y: h + 46,
        vx: dir + (Math.random() - 0.5) * 60,
        vy,
        r: isBomb ? 26 : 26 + Math.random() * 12,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 3.4,
        hue: hue.h,
        spawnT: now,
        enterT: null,
        sliced: false,
      });
    };

    const segCircle = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      cx: number,
      cy: number,
      r: number
    ) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len2 = dx * dx + dy * dy || 1;
      let t = ((cx - x1) * dx + (cy - y1) * dy) / len2;
      t = Math.max(0, Math.min(1, t));
      const px = x1 + t * dx;
      const py = y1 + t * dy;
      const ddx = cx - px;
      const ddy = cy - py;
      return ddx * ddx + ddy * ddy <= r * r;
    };

    const burst = (x: number, y: number, color: string, n = 16, power = 340) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 60 + Math.random() * power;
        s.parts.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 60,
          life: 0,
          max: 0.5 + Math.random() * 0.5,
          color,
          size: 2 + Math.random() * 4,
        });
      }
    };

    const sliceAt = (x1: number, y1: number, x2: number, y2: number, now: number) => {
      const speed = Math.hypot(x2 - x1, y2 - y1);
      if (speed < 3) return;
      for (const o of s.objs) {
        if (o.sliced) continue;
        if (!segCircle(x1, y1, x2, y2, o.x, o.y, o.r + 6)) continue;

        if (o.kind === "bomb") {
          o.sliced = true;
          s.bombs += 1;
          burst(o.x, o.y, "#f0654a", 46, 520);
          burst(o.x, o.y, "#eccd87", 26, 380);
          sfx.boom();
          setFlash("سایه رو زدی!");
          finish();
          return;
        }

        o.sliced = true;
        s.hits += 1;
        if (o.enterT !== null) s.reactions.push(now - o.enterT);
        const ang = Math.atan2(y2 - y1, x2 - x1);
        const perp = ang + Math.PI / 2;
        const col = `hsl(${o.hue} 74% 54%)`;
        for (const side of [1, -1] as const) {
          s.halves.push({
            x: o.x,
            y: o.y,
            vx: o.vx + Math.cos(perp) * 130 * side,
            vy: o.vy * 0.55 + Math.sin(perp) * 130 * side - 60,
            r: o.r,
            rot: o.rot,
            vr: o.vr + side * 3,
            hue: o.hue,
            side,
            life: 0,
          });
        }
        burst(o.x, o.y, col, 18, 300);
        sfx.slice();
        setFlash(`+۱  ${faDigits(s.hits)}/${faDigits(TARGET_HITS)}`);

        if (s.hits >= TARGET_HITS) {
          finish();
          return;
        }
      }
    };

    const drawFruit = (o: Obj) => {
      ctx.save();
      ctx.translate(o.x, o.y);
      ctx.rotate(o.rot);
      const g = ctx.createRadialGradient(-o.r * 0.35, -o.r * 0.4, o.r * 0.1, 0, 0, o.r);
      g.addColorStop(0, `hsl(${o.hue} 88% 68%)`);
      g.addColorStop(0.6, `hsl(${o.hue} 76% 50%)`);
      g.addColorStop(1, `hsl(${o.hue} 70% 32%)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, o.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(8,9,11,0.55)";
      ctx.lineWidth = 2;
      ctx.stroke();
      // leaf
      ctx.fillStyle = "rgba(127,145,96,0.95)";
      ctx.beginPath();
      ctx.ellipse(o.r * 0.28, -o.r * 0.86, o.r * 0.36, o.r * 0.16, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.32)";
      ctx.beginPath();
      ctx.ellipse(-o.r * 0.34, -o.r * 0.36, o.r * 0.24, o.r * 0.14, -0.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawBomb = (o: Obj, now: number) => {
      ctx.save();
      ctx.translate(o.x, o.y);
      ctx.rotate(o.rot * 0.25);
      const g = ctx.createRadialGradient(-o.r * 0.4, -o.r * 0.4, o.r * 0.1, 0, 0, o.r);
      g.addColorStop(0, "#3a414d");
      g.addColorStop(1, "#0c0e12");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, o.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#f0654a";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // vermillion warning ring
      ctx.strokeStyle = `rgba(240,101,74,${0.35 + Math.sin(now / 90) * 0.3})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, o.r + 7, 0, Math.PI * 2);
      ctx.stroke();
      // fuse
      ctx.strokeStyle = "#c9a44c";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(o.r * 0.3, -o.r * 0.9);
      ctx.quadraticCurveTo(o.r * 0.7, -o.r * 1.4, o.r * 1.05, -o.r * 1.15);
      ctx.stroke();
      const flick = 3 + Math.random() * 3;
      ctx.fillStyle = "#eccd87";
      ctx.beginPath();
      ctx.arc(o.r * 1.05, -o.r * 1.15, flick, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawHalf = (hf: Half) => {
      ctx.save();
      ctx.translate(hf.x, hf.y);
      ctx.rotate(hf.rot);
      const g = ctx.createLinearGradient(0, -hf.r, 0, hf.r);
      g.addColorStop(0, `hsl(${hf.hue} 84% 62%)`);
      g.addColorStop(1, `hsl(${hf.hue} 72% 42%)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      if (hf.side === 1) ctx.arc(0, 0, hf.r, 0, Math.PI);
      else ctx.arc(0, 0, hf.r, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fillRect(-hf.r, hf.side === 1 ? -1 : -2, hf.r * 2, 3);
      ctx.strokeStyle = "rgba(8,9,11,0.5)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    };

    sliceRef.current = sliceAt;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - s.lastT) / 1000);
      s.lastT = now;
      if (s.over) {
        // let particles settle briefly then stop
      }

      const { w, h, dpr } = s;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // dark play field so fruit reads against any background image
      ctx.fillStyle = "rgba(6,7,10,0.55)";
      ctx.fillRect(0, 0, w, h);

      if (!s.over) {
        // spawn
        if (now >= s.nextSpawn) {
          spawn(now);
          const interval = Math.max(430, 820 - s.hits * 34);
          s.nextSpawn = now + interval;
        }
        // time limit
        const left = TIME_LIMIT - (now - s.startT);
        if (left <= 0) finish();
      }

      // physics
      for (const o of s.objs) {
        o.vy += GRAVITY * dt;
        o.x += o.vx * dt;
        o.y += o.vy * dt;
        o.rot += o.vr * dt;
        if (o.enterT === null && o.y - o.r < h) o.enterT = now;
        if (!o.sliced && o.y - o.r > h + 60 && o.vy > 0) {
          o.sliced = true;
          if (o.kind === "fruit") s.missed += 1;
        }
      }
      s.objs = s.objs.filter((o) => !(o.sliced && o.kind === "fruit" && o.y - o.r > h + 60));

      for (const hf of s.halves) {
        hf.vy += GRAVITY * dt;
        hf.x += hf.vx * dt;
        hf.y += hf.vy * dt;
        hf.rot += hf.vr * dt;
        hf.life += dt;
      }
      s.halves = s.halves.filter((hf) => hf.life < 2.4 && hf.y < h + 120);

      for (const p of s.parts) {
        p.vy += GRAVITY * 0.55 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life += dt;
      }
      s.parts = s.parts.filter((p) => p.life < p.max);

      // ---- render
      for (const hf of s.halves) {
        ctx.globalAlpha = Math.max(0, 1 - hf.life / 2.4);
        drawHalf(hf);
      }
      ctx.globalAlpha = 1;

      for (const o of s.objs) {
        if (o.sliced) continue;
        if (o.kind === "bomb") drawBomb(o, now);
        else drawFruit(o);
      }

      for (const p of s.parts) {
        const a = 1 - p.life / p.max;
        ctx.globalAlpha = Math.max(0, a);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // blade trail
      s.trail = s.trail.filter((t) => now - t.t < 190);
      if (s.trail.length > 1) {
        for (let i = 1; i < s.trail.length; i++) {
          const a = s.trail[i];
          const b = s.trail[i - 1];
          const age = (now - a.t) / 190;
          ctx.strokeStyle = `rgba(255,250,235,${(1 - age) * 0.85})`;
          ctx.lineWidth = (1 - age) * 13 + 2;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(b.x, b.y);
          ctx.lineTo(a.x, a.y);
          ctx.stroke();
        }
      }

      // HUD text on canvas (kept light)
      if (!s.over) {
        const left = Math.max(0, TIME_LIMIT - (now - s.startT));
        if (now - hudTick > 200) {
          hudTick = now;
          setHud({
            hits: s.hits,
            missed: s.missed,
            bombs: s.bombs,
            left: Math.ceil(left / 1000),
          });
        }
      }
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [finish]);

  /* ------------------------------------------------------------ pointer */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pos = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const down = (e: PointerEvent) => {
      const p = pos(e);
      const s = stateRef.current;
      s.pointer = { x: p.x, y: p.y, px: p.x, py: p.y };
      s.trail.push({ x: p.x, y: p.y, t: performance.now() });
      canvas.setPointerCapture?.(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      const p = pos(e);
      const s = stateRef.current;
      if (s.over) return;
      const prev = s.pointer.x < -900 ? p : s.pointer;
      s.pointer = { x: p.x, y: p.y, px: prev.x, py: prev.y };
      s.trail.push({ x: p.x, y: p.y, t: performance.now() });
      if (s.trail.length > 40) s.trail.shift();
      sliceRef.current(prev.x, prev.y, p.x, p.y, performance.now());
    };
    const up = () => {
      const s = stateRef.current;
      s.pointer = { x: -999, y: -999, px: -999, py: -999 };
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    canvas.addEventListener("pointerleave", up);
    return () => {
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointerleave", up);
    };
  }, []);

  /* clear flash text */
  useEffect(() => {
    if (!flash) return;
    const id = window.setTimeout(() => setFlash(null), 620);
    return () => window.clearTimeout(id);
  }, [flash]);

  return (
    <div ref={wrapRef} className="absolute inset-0 touch-none select-none">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${assetUrl("trial-fruit.svg")})` }}
      />
      <div className="absolute inset-0 bg-ink/45" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 p-4 md:flex md:justify-between md:p-6">
        <div className="grid min-w-0 grid-cols-3 gap-2 md:flex md:gap-6">
          <div>
            <div className="smallcaps min-h-6 leading-tight text-gold md:min-h-0">زده‌شده</div>
            <div className="font-display tnum min-w-[4ch] whitespace-nowrap text-3xl font-extrabold text-washi md:text-4xl">
              {faDigits(hud.hits)}
              <span className="text-washi-faint">/{faDigits(TARGET_HITS)}</span>
            </div>
          </div>
          <div>
            <div className="smallcaps min-h-6 leading-tight text-washi-faint md:min-h-0">از دست‌رفته</div>
            <div className="font-display tnum min-w-[3ch] text-3xl font-extrabold text-washi-dim md:text-4xl">
              {faDigits(hud.missed)}
            </div>
          </div>
          <div>
            <div className="smallcaps min-h-6 leading-tight text-washi-faint md:min-h-0">برخورد با سایه</div>
            <div
              className={`font-display tnum min-w-[3ch] text-3xl font-extrabold md:text-4xl ${
                hud.bombs ? "text-shu-bright" : "text-washi-dim"
              }`}
            >
              {faDigits(hud.bombs)}
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="smallcaps min-h-6 leading-tight text-washi-faint md:min-h-0">زمان</div>
          <div
            className={`font-display tnum min-w-[9ch] whitespace-nowrap text-3xl font-extrabold md:text-4xl ${
              hud.left <= 8 ? "text-shu-bright" : "text-washi"
            }`}
          >
            {faDigits(hud.left)} ثانیه
          </div>
        </div>
      </div>

      {flash && (
        <div className="pointer-events-none absolute inset-x-0 top-1/3 grid place-items-center">
          <span
            className={`font-display animate-[pulse_0.5s_ease-out] text-3xl font-extrabold tracking-[0.14em] md:text-5xl ${
              flash.startsWith("سایه") ? "text-shu-bright" : "text-gold-bright"
            }`}
          >
            {flash}
          </span>
        </div>
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-4 text-center">
        <span className="smallcaps text-washi-dim">
          روی میوه‌ها بکش تا نصف بشن؛ به سایه‌ها دست نزن.
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ wrapper ---- */

export function ReactionTrial() {
  const { recordTrial, next } = useJourney();
  const [phase, setPhase] = useState<TrialPhase>("brief");
  const [result, setResult] = useState<TrialResult | null>(null);
  const [stats, setStats] = useState<StatRow[]>([]);

  const handleDone = useCallback(
    (m: Record<string, number>) => {
      const base = {
        key: "reaction" as const,
        metrics: m,
        completedAt: Date.now(),
      };
      const parts = scoreTrial(base);
      const r: TrialResult = { ...base, ...parts };
      const rows: StatRow[] = [
        {
          label: "میانگین زمان واکنش",
          value: `${faDigits(m.avgReactionMs)} میلی‌ثانیه`,
          hint: "از لحظهٔ دیده‌شدن میوه تا رسیدن تیغه",
          tone: "gold",
        },
        { label: "سریع‌ترین واکنش", value: `${faDigits(m.bestReactionMs)} میلی‌ثانیه` },
        { label: "میوه‌های زده‌شده", value: `${faDigits(m.hits)} از ۱۰`, tone: "moss" },
        { label: "میوه‌های ازدست‌رفته", value: faDigits(m.missed) },
        { label: "برخورد با سایه", value: faDigits(m.bombs), tone: m.bombs ? "shu" : "washi" },
        {
          label: "دقت",
          value: `٪${faDigits(m.accuracyPct)}`,
          hint: "میوه‌های زده‌شده تقسیم بر کل برخوردها",
        },
        {
          label: "نتیجه",
          value: m.completed ? "آزمون کامل شد" : m.bombs ? "به سایه خوردی" : "وقت تموم شد",
          tone: m.completed ? "moss" : "shu",
        },
        { label: "مدت آزمون", value: `${faDigits((m.durationMs / 1000).toFixed(1))} ثانیه` },
      ];
      setStats(rows);
      setResult(r);
      recordTrial(r);
      setPhase("debrief");
    },
    [recordTrial]
  );

  return (
    <TrialFrame
      kanji="و"
      title="میوه و سایه"
      subtitle="میوه‌ها و سایه‌ها توی محوطه بالا میان. ده میوه رو بزن تا رد بشی؛ اگه به سایه بخوری، آزمون همون‌جا تموم می‌شه."
      rules={[
        "برای رد شدن، ده میوه رو با کشیدن انگشت نصف کن.",
        "به سایه‌ها دست نزن؛ برخورد با هرکدوم آزمون رو تموم می‌کنه.",
        "اگه میوه‌ای از دستت در بره، خطا حساب می‌شه.",
        "شصت ثانیه وقت داری؛ انگشتت رو بکش، فقط ضربه نزن.",
      ]}
      measures={[
        "میانگین واکنش",
        "میوه‌های زده‌شده",
        "خطاها",
        "برخورد با سایه",
        "دقت",
        "مدت آزمون",
      ]}
      image={assetUrl("trial-fruit.svg")}
      phase={phase}
      onStart={() => setPhase("play")}
      result={result}
      stats={stats}
      onContinue={() => next()}
    >
      {phase === "play" && <FruitGame onDone={handleDone} />}
    </TrialFrame>
  );
}
