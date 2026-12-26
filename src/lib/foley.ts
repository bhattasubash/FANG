/**
 * Synthesized WebAudio UI sounds adapted from kayzee-xp + FANG zine tactile foley.
 * Zero external audio samples. Nothing plays until enabled / after first gesture.
 */

let ac: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = false;

function ensure(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ac) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ac = new AC();
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 3;
    master = ac.createGain();
    master.gain.value = enabled ? 0.5 : 0;
    master.connect(comp);
    comp.connect(ac.destination);
  }
  if (ac.state === 'suspended') {
    void ac.resume().catch(() => {});
  }
  return ac;
}

export function setFoleyEnabled(next: boolean): void {
  enabled = next;
  const ctx = ensure();
  if (ctx && master) {
    master.gain.setTargetAtTime(enabled ? 0.5 : 0, ctx.currentTime, 0.015);
  }
}

export function isFoleyEnabled(): boolean {
  return enabled;
}

function env(g: GainNode, t: number, a: number, peak: number, d: number): void {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
}

function tone(
  ctx: AudioContext,
  type: OscillatorType,
  f0: number,
  f1: number,
  t: number,
  dur: number,
  peak: number,
  a = 0.004
): void {
  if (!master) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.9);
  env(g, t, a, peak, dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + a + dur + 0.05);
}

function createNoise(ctx: AudioContext, dur: number): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  return buf;
}

export function playXpClick(): void {
  if (!enabled) return;
  const ctx = ensure();
  if (!ctx) return;
  const t = ctx.currentTime + 0.005;
  tone(ctx, 'sine', 2100, 1500, t, 0.035, 0.16);
  tone(ctx, 'triangle', 900, 700, t, 0.02, 0.05);
}

export function playXpOpen(): void {
  if (!enabled) return;
  const ctx = ensure();
  if (!ctx) return;
  const t = ctx.currentTime + 0.005;
  tone(ctx, 'triangle', 523.25, 523.25, t, 0.09, 0.15);
  tone(ctx, 'triangle', 783.99, 783.99, t + 0.055, 0.16, 0.13);
  tone(ctx, 'sine', 1567.98, 1567.98, t + 0.055, 0.12, 0.03);
}

export function playXpClose(): void {
  if (!enabled) return;
  const ctx = ensure();
  if (!ctx) return;
  const t = ctx.currentTime + 0.005;
  tone(ctx, 'triangle', 659.25, 659.25, t, 0.07, 0.12);
  tone(ctx, 'triangle', 440, 392, t + 0.05, 0.14, 0.11);
}

export function playXpBalloon(): void {
  if (!enabled) return;
  const ctx = ensure();
  if (!ctx) return;
  const t = ctx.currentTime + 0.005;
  tone(ctx, 'sine', 987.77, 987.77, t, 0.11, 0.08);
  tone(ctx, 'sine', 1318.5, 1318.5, t + 0.085, 0.2, 0.07);
}

export function playXpError(): void {
  if (!enabled) return;
  const ctx = ensure();
  if (!ctx) return;
  const t = ctx.currentTime + 0.005;
  tone(ctx, 'square', 220, 220, t, 0.14, 0.06);
  tone(ctx, 'square', 164.8, 164.8, t + 0.15, 0.2, 0.06);
}

/** Dry paper-sheet slide rustle for Shuffle. */
export function playShuffleRustle(): void {
  if (!enabled) return;
  const ctx = ensure();
  if (!ctx || !master) return;
  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = createNoise(ctx, 0.14);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1400, now);
  filter.frequency.exponentialRampToValueAtTime(620, now + 0.13);
  filter.Q.value = 1.1;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.18, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

  src.connect(filter).connect(gain).connect(master);
  src.start(now);
  src.stop(now + 0.15);
}

/** Mechanical focal shutter snap for Drop Zone. */
export function playShutterSnap(): void {
  if (!enabled) return;
  const ctx = ensure();
  if (!ctx || !master) return;
  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = createNoise(ctx, 0.045);

  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(2200, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.24, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

  src.connect(hp).connect(gain).connect(master);
  src.start(now);
  src.stop(now + 0.05);
}

/** Solid rubber stamp thud + XP ding for Export / Print. */
export function playStampThud(): void {
  if (!enabled) return;
  const ctx = ensure();
  if (!ctx) return;
  const now = ctx.currentTime;
  tone(ctx, 'triangle', 140, 42, now, 0.16, 0.35);
  tone(ctx, 'sine', 1318.5, 1318.5, now + 0.08, 0.65, 0.09, 0.003);
}
