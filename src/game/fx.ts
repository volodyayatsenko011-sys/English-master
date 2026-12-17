// Звуки (синтезовані Web Audio — власні, без файлів) і вібрація там, де вона підтримується.
import { store } from '../lib/store';

let ctx: AudioContext | null = null;
const on = () => store.get().settings.sound !== false;

function tone(freq: number, at: number, dur: number, type: OscillatorType = 'sine', vol = 0.08) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, ctx.currentTime + at);
  g.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + at + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + at); o.stop(ctx.currentTime + at + dur + 0.02);
}

function play(kind: 'ok' | 'bad' | 'win' | 'tap') {
  if (!on()) return;
  try {
    ctx = ctx ?? new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    if (kind === 'ok') { tone(659, 0, 0.12, 'triangle'); tone(988, 0.09, 0.18, 'triangle'); }
    if (kind === 'bad') { tone(196, 0, 0.22, 'sawtooth', 0.04); tone(156, 0.1, 0.25, 'sawtooth', 0.04); }
    if (kind === 'win') [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle'));
    if (kind === 'tap') tone(880, 0, 0.04, 'square', 0.02);
  } catch { /* аудіо недоступне */ }
}

function buzz(p: number | number[]) { try { navigator.vibrate?.(p); } catch { /* iOS Safari не підтримує вібрацію з веба */ } }

export const fx = {
  ok() { play('ok'); buzz(15); },
  bad() { play('bad'); buzz([30, 40, 30]); },
  win() { play('win'); buzz([20, 30, 20, 30, 40]); },
  tap() { play('tap'); },
};
