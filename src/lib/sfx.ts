/* =========================================================================
   PROCEDURAL SOUND DESIGN — no audio files, no network, synthesised live
   with the Web Audio API. Everything is muted until the first user gesture.
   ========================================================================= */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;

function ensure(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    } catch {
      return null;
    }
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export function unlockAudio() {
  ensure();
}

export function setMuted(v: boolean) {
  muted = v;
  if (master) master.gain.value = v ? 0 : 0.5;
}

export function isMuted() {
  return muted;
}

function tone(
  freq: number,
  dur: number,
  type: OscillatorType,
  vol = 0.3,
  delay = 0,
  glideTo?: number
) {
  const c = ensure();
  if (!c || !master || muted) return;
  const t0 = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur: number, vol = 0.3, freq = 1200, q = 1) {
  const c = ensure();
  if (!c || !master || muted) return;
  const frames = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, frames, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const src = c.createBufferSource();
  src.buffer = buf;
  const bp = c.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = freq;
  bp.Q.value = q;
  const g = c.createGain();
  g.gain.value = vol;
  src.connect(bp).connect(g).connect(master);
  src.start();
}

export const sfx = {
  /** blade through the air + target */
  slice() {
    noise(0.26, 0.34, 2400, 0.8);
    tone(880, 0.16, "triangle", 0.16, 0, 320);
  },
  /** heavy temple gong — trial start */
  gong() {
    tone(98, 2.4, "sine", 0.4, 0, 66);
    tone(147, 1.9, "sine", 0.18, 0.02);
    tone(196, 1.2, "triangle", 0.08, 0.03);
  },
  /** correct answer / reward */
  chime() {
    tone(1174, 0.5, "sine", 0.18);
    tone(1568, 0.7, "sine", 0.12, 0.06);
  },
  /** wrong answer */
  buzz() {
    tone(150, 0.3, "sawtooth", 0.14, 0, 82);
  },
  /** bomb / catastrophic failure */
  boom() {
    noise(0.7, 0.5, 240, 0.4);
    tone(70, 0.8, "sine", 0.4, 0, 34);
  },
  /** UI tick */
  tick() {
    tone(1320, 0.05, "square", 0.06);
  },
  /** UI confirm */
  confirm() {
    tone(660, 0.12, "triangle", 0.16);
    tone(990, 0.2, "triangle", 0.12, 0.07);
  },
  /** countdown blip */
  blip() {
    tone(520, 0.1, "sine", 0.2);
  },
  /** memory lantern lit */
  note(i: number) {
    const scale = [523.25, 659.25, 783.99, 987.77];
    tone(scale[i % scale.length], 0.4, "sine", 0.22);
  },
  /** reveal flourish */
  flourish() {
    [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      tone(f, 1.4, "sine", 0.14, i * 0.11)
    );
    noise(1.6, 0.1, 5200, 0.6);
  },
};
