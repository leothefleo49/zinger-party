/** Tiny synth sound engine — no audio files, works offline, unlocks on first tap. */

export type SoundName =
  | 'click'
  | 'tick'
  | 'tickHot'
  | 'correct'
  | 'skip'
  | 'start'
  | 'countdown'
  | 'buzz'
  | 'steal'
  | 'win'
  | 'toggle';

let ctx: AudioContext | null = null;
let enabled = true;
let master: GainNode | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
      master = ctx.createGain();
      master.gain.value = 0.42;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

export function setSoundEnabled(value: boolean): void {
  enabled = value;
}

export function unlockAudio(): void {
  if (enabled) getContext();
}

interface ToneOptions {
  freq: number;
  endFreq?: number;
  duration: number;
  type?: OscillatorType;
  gain?: number;
  delay?: number;
}

function tone(audio: AudioContext, opts: ToneOptions): void {
  const { freq, endFreq, duration, type = 'sine', gain = 0.5, delay = 0 } = opts;
  const t0 = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const g = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (endFreq && endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(g);
  g.connect(master!);
  osc.start(t0);
  osc.stop(t0 + duration + 0.04);
}

function noiseBurst(audio: AudioContext, duration: number, gain = 0.2, delay = 0): void {
  const t0 = audio.currentTime + delay;
  const frames = Math.max(1, Math.floor(audio.sampleRate * duration));
  const buffer = audio.createBuffer(1, frames, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  }
  const src = audio.createBufferSource();
  src.buffer = buffer;
  const g = audio.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  src.connect(g);
  g.connect(master!);
  src.start(t0);
}

export function playSound(name: SoundName): void {
  if (!enabled) return;
  const audio = getContext();
  if (!audio) return;
  switch (name) {
    case 'click':
      tone(audio, { freq: 520, endFreq: 420, duration: 0.06, type: 'triangle', gain: 0.22 });
      break;
    case 'toggle':
      tone(audio, { freq: 740, endFreq: 960, duration: 0.07, type: 'sine', gain: 0.2 });
      break;
    case 'tick':
      tone(audio, { freq: 880, endFreq: 620, duration: 0.055, type: 'square', gain: 0.09 });
      break;
    case 'tickHot':
      tone(audio, { freq: 1120, endFreq: 780, duration: 0.05, type: 'square', gain: 0.15 });
      break;
    case 'correct':
      tone(audio, { freq: 660, duration: 0.11, type: 'triangle', gain: 0.34 });
      tone(audio, { freq: 990, duration: 0.16, type: 'triangle', gain: 0.3, delay: 0.075 });
      break;
    case 'skip':
      tone(audio, { freq: 300, endFreq: 210, duration: 0.11, type: 'sawtooth', gain: 0.18 });
      noiseBurst(audio, 0.06, 0.08);
      break;
    case 'start':
      tone(audio, { freq: 392, duration: 0.1, type: 'triangle', gain: 0.26 });
      tone(audio, { freq: 523, duration: 0.1, type: 'triangle', gain: 0.28, delay: 0.09 });
      tone(audio, { freq: 784, duration: 0.18, type: 'triangle', gain: 0.3, delay: 0.18 });
      break;
    case 'countdown':
      tone(audio, { freq: 520, duration: 0.1, type: 'triangle', gain: 0.28 });
      break;
    case 'buzz':
      tone(audio, { freq: 165, endFreq: 140, duration: 0.75, type: 'sawtooth', gain: 0.42 });
      tone(audio, { freq: 170, endFreq: 145, duration: 0.75, type: 'square', gain: 0.24 });
      noiseBurst(audio, 0.3, 0.16);
      break;
    case 'steal':
      tone(audio, { freq: 523, duration: 0.11, type: 'triangle', gain: 0.26 });
      tone(audio, { freq: 659, duration: 0.11, type: 'triangle', gain: 0.26, delay: 0.09 });
      tone(audio, { freq: 1047, duration: 0.2, type: 'triangle', gain: 0.3, delay: 0.18 });
      break;
    case 'win':
      [523, 659, 784, 1047, 1319].forEach((f, i) => {
        tone(audio, { freq: f, duration: 0.24, type: 'triangle', gain: 0.3, delay: i * 0.11 });
        tone(audio, { freq: f / 2, duration: 0.22, type: 'sine', gain: 0.16, delay: i * 0.11 });
      });
      break;
  }
}

export function haptic(pattern: number | number[] = 12): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(pattern);
  } catch {
    // ignore
  }
}
